"use client";

import { useEffect, useRef, useState } from "react";

import { UC_NOTICES } from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import { BasemapSwitch } from "@/components/PanelMap/BasemapSwitch";
import { GEODATA_BASE_URL } from "@/components/PanelMap/useGeodata";
import { ProtoCardNotice } from "@/components/ProtoPanel/ProtoCard";
import {
  type UcContorno,
  ucContornoSegments,
} from "@/features/panels/conservacao/conservacaoUnidadeContorno";
import type { UcUnidade } from "@/features/panels/conservacao/conservacaoUnidadePanel";
import type { BasemapKind } from "@/lib/panelMap/basemaps";
import {
  createUcMapEngine,
  UC_FILL_COLOR,
  UC_MUNICIPIOS_COLOR,
  type UcMapEngine,
} from "@/lib/ucMapEngine";
import { cn } from "@/lib/utils";

const DIVISAS_URL = `${GEODATA_BASE_URL}/vector/divisas_municipais.geojson`;

const ucUrl = (cdCnuc: string) =>
  `${GEODATA_BASE_URL}/${ucContornoSegments(cdCnuc).join("/")}`;

export type ConservacaoUnidadeMapaProps = {
  unidade: Pick<UcUnidade, "cdCnuc" | "nome">;
  contorno: UcContorno;

  // Gestos cooperativos: no card, sim; na tela cheia, não.
  cooperative: boolean;

  // O card guarda o basemap: o mesmo no card e na tela cheia, e o crédito da
  // imagem baixada segue ele.
  basemap: BasemapKind;
  onBasemapChange: (kind: BasemapKind) => void;
  className?: string;
};

// Monta o motor uma vez por componente: a UC, os gestos e o basemap inicial
// valem pela vida dele. Outra UC é outro componente (`key` no card).
function useUcMapEngine(props: ConservacaoUnidadeMapaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef(props);
  const [engine, setEngine] = useState<UcMapEngine | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;
    const { unidade, contorno, cooperative, basemap } = mountRef.current;

    return createUcMapEngine(container, {
      ucUrl: ucUrl(unidade.cdCnuc),
      divisasUrl: DIVISAS_URL,
      bounds: contorno.bounds,
      cooperative,
      basemap,
      onReady: setEngine,
      onError: () => setFailed(true),
    });
  }, []);

  return { containerRef, engine, failed };
}

/**
 * O mapa da UC no MapLibre: a área dela, os limites municipais por cima e os
 * basemaps Padrão e Satélite, com o zoom e os gestos dos outros painéis.
 *
 * @example <ConservacaoUnidadeMapa key={uc.cdCnuc} unidade={uc} contorno={contorno} cooperative basemap={basemap} onBasemapChange={setBasemap} className="h-[560px]" />
 */
export const ConservacaoUnidadeMapa = (props: ConservacaoUnidadeMapaProps) => {
  const { unidade, basemap, onBasemapChange, className } = props;
  const { containerRef, engine, failed } = useUcMapEngine(props);

  useEffect(() => engine?.setBasemap(basemap), [engine, basemap]);
  if (failed) {
    return (
      <div className={cn("grid place-items-center", className)}>
        <ProtoCardNotice tone="warn">{UC_NOTICES.mapaFalhou}</ProtoCardNotice>
      </div>
    );
  }

  // WARNING: `isolate` segura o aviso do gesto cooperativo do MapLibre
  // (z-index 99999) dentro do card, como no PanelMap.
  return (
    <div
      role="region"
      aria-label={`Mapa de ${unidade.nome}`}
      className={cn(
        "relative isolate overflow-hidden rounded-[4px]",
        className,
      )}
    >
      {/* IMPORTANT: o maplibre-gl.css força `position: relative` no contêiner;
          o inline devolve o `absolute inset-0` (ver PanelMap). */}
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        style={{ position: "absolute" }}
      />
      <BasemapSwitch value={basemap} onChange={onBasemapChange} />
    </div>
  );
};

/**
 * Legenda do mapa: a área da UC (ponto do Figma) e os limites municipais.
 *
 * @example <UcMapaLegenda />
 */
export const UcMapaLegenda = () => (
  <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#454244]">
    <li className="flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="size-[9px] rounded-full"
        style={{ backgroundColor: UC_FILL_COLOR }}
      />
      Área da unidade
    </li>
    <li className="flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="h-px w-3.5"
        style={{ backgroundColor: UC_MUNICIPIOS_COLOR }}
      />
      Limites municipais
    </li>
  </ul>
);
