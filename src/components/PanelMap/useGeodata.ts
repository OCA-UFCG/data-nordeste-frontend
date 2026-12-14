"use client";

import type { FeatureCollection } from "geojson";
import { useCallback, useEffect, useRef, useState } from "react";

import { featureFileFor } from "@/features/panelMap/geodataFiles";
import type {
  GeodataManifest,
  GeodataStyles,
  PanelIndicator,
} from "@/features/panelMap/geodataTypes";

export const GEODATA_BASE_URL = "/api/geodata";

export type ReadyGeodata = {
  status: "ready";
  styles: GeodataStyles;
  manifest: GeodataManifest;
  features: FeatureCollection;
  states: FeatureCollection;
  areas: FeatureCollection;
};

export type GeodataState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | ReadyGeodata;

export type GeodataFetch = (url: string) => Promise<Response>;

/** Um JSON do GEODATA_DIR pela rota; resposta não ok vira erro com a URL. */
export async function fetchGeodataJson<Body>(
  fetchGeodata: GeodataFetch,
  path: string,
): Promise<Body> {
  const url = `${GEODATA_BASE_URL}/${path}`;
  const response = await fetchGeodata(url);

  if (!response.ok) {
    throw new Error(
      `Geodata request "${url}" failed with status ${response.status}; expected a JSON file from GEODATA_DIR.`,
    );
  }

  return (await response.json()) as Body;
}

/** Busca os cinco arquivos de que o mapa de um indicador precisa, em paralelo. */
export async function loadGeodata(
  indicator: PanelIndicator,
  fetchGeodata: GeodataFetch,
  featureFile: string = featureFileFor(indicator),
): Promise<ReadyGeodata> {
  const [styles, manifest, features, states, areas] = await Promise.all([
    fetchGeodataJson<GeodataStyles>(fetchGeodata, "styles.json"),
    fetchGeodataJson<GeodataManifest>(fetchGeodata, "manifest.json"),
    fetchGeodataJson<FeatureCollection>(fetchGeodata, featureFile),
    fetchGeodataJson<FeatureCollection>(fetchGeodata, "vector/estados.geojson"),
    fetchGeodataJson<FeatureCollection>(fetchGeodata, "vector/areas.geojson"),
  ]);

  return { status: "ready", styles, manifest, features, states, areas };
}

function geodataFailure(indicator: PanelIndicator, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  console.error(
    JSON.stringify({ event: "panel_map_geodata_failed", indicator, message }),
  );

  return { status: "error", message } as const;
}

// WHY o fetch global é lido na chamada e chamado como função solta: um
// `deps.fetch(url)` perde o `this` e o navegador lança "Illegal invocation"; e
// ler na chamada deixa o teste trocar o fetch com `vi.stubGlobal`.
export const globalFetch: GeodataFetch = (url) => fetch(url);

/**
 * O `fetchGeodata` com identidade fixa entre renders, sempre chamando o mais
 * recente. Os hooks de geodados o usam como dependência dos efeitos de carga.
 *
 * IMPORTANT: não use o `fetchGeodata` cru como dependência. No build de
 * produção o minificador embutiu o `globalFetch` no parâmetro padrão
 * (`t=e=>fetch(e)`): uma função nova a cada render reiniciava a carga, e o
 * mapa ficava preso em "Carregando mapa…" no gamma (#416).
 *
 * @example const stableFetch = useStableGeodataFetch(fetchGeodata); useEffect(() => { load(stableFetch) }, [stableFetch]);
 */
export function useStableGeodataFetch(
  fetchGeodata: GeodataFetch,
): GeodataFetch {
  const latest = useRef(fetchGeodata);

  useEffect(() => {
    latest.current = fetchGeodata;
  });

  return useCallback((url: string) => latest.current(url), []);
}

/**
 * Geodados do mapa de um indicador (estilos, manifest e GeoJSONs). Qualquer
 * resposta que não seja ok, ou JSON inválido, vira `status: "error"`.
 * `featureFile` troca o arquivo das feições (padrão: o do indicador).
 *
 * @example const geodata = useGeodata("pib"); if (geodata.status === "ready") …
 */
export function useGeodata(
  indicator: PanelIndicator,
  fetchGeodata: GeodataFetch = globalFetch,
  featureFile: string = featureFileFor(indicator),
): GeodataState {
  const [state, setState] = useState<GeodataState>({ status: "loading" });
  const stableFetch = useStableGeodataFetch(fetchGeodata);

  useEffect(() => {
    let cancelled = false;

    setState({ status: "loading" });
    loadGeodata(indicator, stableFetch, featureFile)
      .catch((error: unknown) => geodataFailure(indicator, error))
      .then((next) => (cancelled ? undefined : setState(next)));

    return () => void (cancelled = true);
  }, [indicator, stableFetch, featureFile]);

  return state;
}
