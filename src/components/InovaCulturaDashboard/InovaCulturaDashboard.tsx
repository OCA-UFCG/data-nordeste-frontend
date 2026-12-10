"use client";

import Link from "next/link";
import {
  INOVA_CULTURA_CARD_TITLES,
  INOVA_CULTURA_DETALHE,
  INOVA_CULTURA_INFO,
  INOVA_CULTURA_INFO_MAPA,
  INOVA_CULTURA_LEGENDA_BOLHAS,
} from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  INOVA_CULTURA_ICON,
  INOVA_CULTURA_MACROTHEME,
  INOVA_CULTURA_TONE,
} from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import { InovaCulturaBigNumbers } from "@/components/InovaCulturaDashboard/InovaCulturaBigNumbers";
import { InovaCulturaFilterBar } from "@/components/InovaCulturaDashboard/InovaCulturaFilterBar";
import { InovaFunnelCard } from "@/components/InovaCulturaDashboard/InovaFunnelCard";
import { InovaMapCard } from "@/components/InovaCulturaDashboard/InovaMapCard";
import {
  INOVA_INSCRITOS_CLASSES,
  INOVA_SELECIONADOS_CLASSES,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import { useInovaCulturaDashboard } from "@/components/InovaCulturaDashboard/useInovaCulturaDashboard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  PROTO_GAP,
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import type { InovaFilters } from "@/features/panels/inovaCultura/inovaCulturaFilters";
import type { InovaCulturaPanelData } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import { buildInovaCulturaAnalise } from "@/features/panels/inovaCultura/inovaCulturaAnalise";
import {
  describeInovaChips,
  resolveInovaCardState,
} from "@/features/panels/inovaCultura/inovaCulturaRecorte";
import type { UfMapGeometry } from "@/features/panels/inovaCultura/ufMapGeometry";
import { cn } from "@/lib/utils";

const LAYOUT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;
const GRID_CLASS = `grid grid-cols-2 ${PROTO_GAP} max-[700px]:grid-cols-1`;

export type InovaCulturaDashboardProps = {
  data: InovaCulturaPanelData;
  filters: InovaFilters;
  geometry: UfMapGeometry | null;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
  macroTheme?: string;
  updatedAt?: string;
};

type InovaCardsViewProps = {
  dashboard: ReturnType<typeof useInovaCulturaDashboard>;
  geometry: UfMapGeometry | null;
  state: ProtoCardState;
  onRetry: () => void;
};

// Os dois mapas lado a lado: inscritos e selecionados, com a mesma geometria.
const InovaCulturaMaps = ({
  dashboard,
  geometry,
  state,
  onRetry,
}: InovaCardsViewProps) => {
  const { mapa, place } = dashboard;

  return (
    <>
      <InovaMapCard
        titulo={INOVA_CULTURA_CARD_TITLES.inscritos}
        subtitulo={place}
        info={INOVA_CULTURA_INFO_MAPA[mapa.modo].inscritos}
        geometry={geometry}
        modo={mapa.modo}
        valores={mapa.inscritos}
        classes={INOVA_INSCRITOS_CLASSES}
        destaque={mapa.destaque}
        rotuloValor="Projetos inscritos"
        legendaBolhas={INOVA_CULTURA_LEGENDA_BOLHAS.inscritos}
        state={state}
        onRetry={onRetry}
      />
      <InovaMapCard
        titulo={INOVA_CULTURA_CARD_TITLES.selecionados}
        subtitulo={place}
        info={INOVA_CULTURA_INFO_MAPA[mapa.modo].selecionados}
        geometry={geometry}
        modo={mapa.modo}
        valores={mapa.selecionados}
        classes={INOVA_SELECIONADOS_CLASSES}
        destaque={mapa.destaque}
        rotuloValor="Projetos selecionados"
        projetos={mapa.projetos}
        legendaBolhas={INOVA_CULTURA_LEGENDA_BOLHAS.selecionados}
        state={state}
        onRetry={onRetry}
      />
    </>
  );
};

// Números, mapas e funil da aba aberta; o funil vai no fim, como no protótipo.
const InovaCulturaCards = ({
  dashboard,
  geometry,
  state,
  onRetry,
}: InovaCardsViewProps) => {
  const detalhe = INOVA_CULTURA_DETALHE[dashboard.filters.visao];

  return (
    <div className={cn("flex flex-col", PROTO_GAP)}>
      <InovaCulturaBigNumbers
        totais={dashboard.totais}
        legenda={dashboard.legenda}
        state={state}
        onRetry={onRetry}
      />
      <div className={GRID_CLASS}>
        <InovaCulturaMaps
          dashboard={dashboard}
          geometry={geometry}
          state={state}
          onRetry={onRetry}
        />
      </div>
      <InovaFunnelCard
        titulo={INOVA_CULTURA_CARD_TITLES.funil}
        subtitulo={dashboard.place}
        info={INOVA_CULTURA_INFO.funil}
        etapas={dashboard.etapas}
        detalheBotao={detalhe.botao}
        detalheTitulo={detalhe.titulo}
        detalheSubtitulo={dashboard.place}
        detalhe={dashboard.detalhe}
        state={state}
        onRetry={onRetry}
      />
    </div>
  );
};

// Área abaixo da barra: o painel da aba e o botão do catálogo.
const InovaCulturaBody = ({
  catalogHref,
  ...cards
}: InovaCardsViewProps & { catalogHref: string | null }) => (
  <div style={protoToneStyle(INOVA_CULTURA_TONE)} className={LAYOUT_CLASS}>
    {/* Mesmo espaço até os cards que nos outros painéis: 24 px, 16 no
        celular. O texto segue a aba e o filtro abertos, como os números. */}
    <div className="mb-6 max-[700px]:mb-4">
      <ProtoVejaMais
        analysis={buildInovaCulturaAnalise(
          cards.dashboard.totais,
          describeInovaChips(
            cards.dashboard.filters,
            cards.dashboard.ufOptions,
          ),
        )}
        state={cards.state}
        icon={INOVA_CULTURA_ICON}
      />
    </div>
    {/* WARNING: a aba usa o filtro vivo do hook, não o da página: o clique
          troca a aba antes de o servidor ser consultado de novo. */}
    <div
      role="tabpanel"
      id="inova-painel"
      aria-labelledby={`inova-visao-${cards.dashboard.filters.visao}`}
    >
      <InovaCulturaCards {...cards} />
    </div>
    {catalogHref ? (
      <Link href={catalogHref} className={cn(BUTTON, "mt-4 flex w-full")}>
        Acessar o catálogo de dados
      </Link>
    ) : null}
  </div>
);

/**
 * Painel Inova Cultura no formato do protótipo: abas e filtros, números, dois
 * mapas por UF, o funil e o botão do catálogo. `failed`: a consulta falhou e
 * os cards mostram "Tentar de novo". `loading`: a página ainda carrega e os
 * cards mostram o esqueleto.
 *
 * @example <InovaCulturaDashboard data={panel} filters={filters} geometry={geometry} catalogHref="/catalog?category=cultura" />
 */
export const InovaCulturaDashboard = ({
  data,
  filters,
  geometry,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = INOVA_CULTURA_MACROTHEME,
  updatedAt,
}: InovaCulturaDashboardProps) => {
  const dashboard = useInovaCulturaDashboard(data, filters, {
    catalogHref,
    macroTheme,
    updatedAt,
  });
  const { retry, retrying } = useProtoRetry();
  const state = resolveInovaCardState(loading, failed, retrying);

  return (
    <ProtoToneContext.Provider value={INOVA_CULTURA_TONE}>
      <ProtoCardMenuContext.Provider value={dashboard.cardMenu}>
        <InovaCulturaFilterBar dashboard={dashboard} disabled={loading} />
        <InovaCulturaBody
          dashboard={dashboard}
          geometry={geometry}
          state={state}
          onRetry={retry}
          catalogHref={catalogHref}
        />
      </ProtoCardMenuContext.Provider>
    </ProtoToneContext.Provider>
  );
};
