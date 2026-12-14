"use client";

import { usePathname } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { INOVA_CULTURA_IMAGE_SOURCE } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  INOVA_CULTURA_ICON,
  INOVA_CULTURA_TONE,
} from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  type RecorteAdapter,
  useRecorteFilters,
} from "@/components/PanelMap/usePanelMapFilters";
import type { ProtoCardMenuContextValue } from "@/components/ProtoPanel/ProtoCardMenu";
import { buildPosterBase } from "@/components/ProtoPanel/posterBase";
import {
  buildInovaSearch,
  type InovaFilters,
  type InovaVisao,
} from "@/features/panels/inovaCultura/inovaCulturaFilters";
import type { InovaCulturaPanelData } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import {
  type InovaMapaCards,
  montarInovaMapaCards,
} from "@/features/panels/inovaCultura/inovaMapaCards";
import {
  inovaToRecorte,
  recorteToInova,
} from "@/features/panels/inovaCultura/inovaMapRecorte";
import { EMPTY_RECORTE, type MapRecorte } from "@/features/panelMap/mapRecorte";
import {
  describeInovaChips,
  describeInovaDetalhe,
  describeInovaLegenda,
  describeInovaPlace,
  type InovaMapaView,
  montarInovaMapa,
} from "@/features/panels/inovaCultura/inovaCulturaRecorte";
import {
  categoriasInova,
  etapasFunil,
  filtrarInova,
  type InovaDetalheItem,
  type InovaEtapa,
  type InovaTotais,
  type InovaUfOpcao,
  totaisInova,
  ufsInova,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";

export type InovaCulturaDashboardModel = {
  filters: InovaFilters;
  selectVisao: (visao: InovaVisao) => void;
  changeFilters: (next: InovaFilters) => void;
  clear: () => void;
  totais: InovaTotais;
  legenda: string;
  place: string;
  mapa: InovaMapaView;
  mapaRecorte: InovaMapRecorte;
  mapaCards: InovaMapaCards;
  etapas: InovaEtapa[];
  detalhe: InovaDetalheItem[];
  ufOptions: InovaUfOpcao[];
  categoriaOptions: string[];
  cardMenu: ProtoCardMenuContextValue;
};

export type InovaPanelInfo = {
  catalogHref: string | null;
  macroTheme: string;
  updatedAt?: string;
};

// WARNING: o painel é tão pequeno que os dados completos já vêm da página; por
// isso filtrar só troca o estado local e a URL, sem navegar nem ir ao servidor.
// WHY a chave: `useState` só lê `initialFilters` no primeiro render. Sem isto,
// `?uf=XX` com o banco fora do ar e um "Tentar de novo" que descarta a UF
// deixariam a UF antiga na tela. Comparar pela chave (e não pelo objeto) evita
// que um RSC novo com o mesmo valor apague a escolha local.
const useInovaFilters = (initialFilters: InovaFilters, pathname: string) => {
  const serverKey = buildInovaSearch(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const [lastServerKey, setLastServerKey] = useState(serverKey);

  if (serverKey !== lastServerKey) {
    setLastServerKey(serverKey);
    setFilters(initialFilters);
  }

  const commit = (next: InovaFilters) => {
    setFilters(next);
    window.history.replaceState(
      null,
      "",
      `${pathname}${buildInovaSearch(next)}`,
    );
  };

  return [filters, commit] as const;
};

export type InovaMapRecorte = Pick<
  PanelMapProps,
  "recorte" | "onRecorteChange"
>;

const INOVA_RECORTE_ADAPTER: RecorteAdapter<InovaFilters> = {
  toRecorte: inovaToRecorte,
  fromRecorte: recorteToInova,
};

type InovaZoom = { visao: InovaVisao; recorte: MapRecorte };

// Recorte dos dois mapas. Aba de estados: é a UF do filtro (clicar no mapa a
// escolhe, escolher na barra aproxima). Aba de categoria: sem UF no filtro, o
// zoom é só dos mapas, o mesmo para os dois; trocar de aba o zera.
const useInovaMapRecorte = (
  filters: InovaFilters,
  commit: (next: InovaFilters) => void,
): InovaMapRecorte => {
  const porFiltro = useRecorteFilters(filters, INOVA_RECORTE_ADAPTER, commit);
  const [zoom, setZoom] = useState<InovaZoom>({
    visao: filters.visao,
    recorte: EMPTY_RECORTE,
  });
  const onZoom = useCallback(
    (recorte: MapRecorte) => setZoom({ visao: "categoria", recorte }),
    [],
  );

  if (zoom.visao !== filters.visao)
    setZoom({ visao: filters.visao, recorte: EMPTY_RECORTE });
  if (filters.visao === "estados") return porFiltro;

  return { recorte: zoom.recorte, onRecorteChange: onZoom };
};

const useInovaCardMenu = (
  pathname: string,
  filters: InovaFilters,
  ufOptions: InovaUfOpcao[],
  panel: InovaPanelInfo,
): ProtoCardMenuContextValue => {
  const { catalogHref, macroTheme, updatedAt } = panel;

  return useMemo(() => {
    const chips = describeInovaChips(filters, ufOptions);

    return {
      share: { path: `${pathname}${buildInovaSearch(filters)}`, chips },
      catalogHref,
      imageSource: INOVA_CULTURA_IMAGE_SOURCE,
      poster: buildPosterBase({
        macroTheme,
        icon: INOVA_CULTURA_ICON,
        tone: INOVA_CULTURA_TONE,
        updatedAt,
        place: describeInovaPlace(filters, ufOptions),
        chips,
      }),
    };
  }, [pathname, filters, ufOptions, catalogHref, macroTheme, updatedAt]);
};

/**
 * Estado do painel Inova Cultura: aba e filtros (na URL), totais do recorte,
 * mapa, funil, detalhe e o menu do card. Trocar de aba limpa Estado e
 * Categoria, como no protótipo.
 *
 * @example const dashboard = useInovaCulturaDashboard(panel, parseInovaFilters(params), { catalogHref: null, macroTheme: "Cultura" });
 */
export const useInovaCulturaDashboard = (
  data: InovaCulturaPanelData,
  initialFilters: InovaFilters,
  panel: InovaPanelInfo,
): InovaCulturaDashboardModel => {
  const pathname = usePathname();
  const [filters, commit] = useInovaFilters(initialFilters, pathname);
  const recorte = useMemo(() => filtrarInova(data, filters), [data, filters]);
  const totais = useMemo(() => totaisInova(recorte), [recorte]);
  const ufOptions = useMemo(() => ufsInova(data), [data]);
  const categoriaOptions = useMemo(() => categoriasInova(data), [data]);
  const mapa = useMemo(
    () => montarInovaMapa(data, recorte, filters),
    [data, recorte, filters],
  );
  const cardMenu = useInovaCardMenu(pathname, filters, ufOptions, panel);
  const mapaRecorte = useInovaMapRecorte(filters, commit);
  const mapaCards = useMemo(
    () => montarInovaMapaCards(mapa, mapaRecorte.recorte),
    [mapa, mapaRecorte.recorte],
  );

  return {
    filters,
    selectVisao: (visao) => commit({ visao, uf: null, categoria: null }),
    changeFilters: commit,
    clear: () => commit({ ...filters, uf: null, categoria: null }),
    totais,
    legenda: describeInovaLegenda(filters, ufOptions),
    place: describeInovaPlace(filters, ufOptions),
    mapa,
    mapaRecorte,
    mapaCards,
    etapas: etapasFunil(totais),
    detalhe: describeInovaDetalhe(filters, recorte),
    ufOptions,
    categoriaOptions,
    cardMenu,
  };
};
