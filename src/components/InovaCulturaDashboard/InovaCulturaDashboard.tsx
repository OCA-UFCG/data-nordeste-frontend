"use client";

import {
  INOVA_CULTURA_CARD_TITLES,
  INOVA_CULTURA_DETALHE,
  INOVA_CULTURA_INFO,
  INOVA_CULTURA_INFO_MAPA,
  INOVA_CULTURA_LEGENDA_BOLHAS,
  INOVA_CULTURA_SOURCE,
} from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  INOVA_CULTURA_ICON,
  INOVA_CULTURA_MACROTHEME,
  INOVA_CULTURA_TONE,
} from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import { InovaCulturaBigNumbers } from "@/components/InovaCulturaDashboard/InovaCulturaBigNumbers";
import { InovaCulturaFilterBar } from "@/components/InovaCulturaDashboard/InovaCulturaFilterBar";
import { InovaFunnelCard } from "@/components/InovaCulturaDashboard/InovaFunnelCard";
import { InovaProjetosTooltip } from "@/components/InovaCulturaDashboard/InovaProjetosTooltip";
import type { PanelMapTooltipTarget } from "@/components/PanelMap/PanelMapTooltip";
import { InovaEstadosMapCard } from "@/components/InovaCulturaDashboard/InovaEstadosMapCard";
import { MapLegend } from "@/components/Panel/charts/mapParts";
import {
  INOVA_BOLHA_COR,
  type InovaMedidaBolha,
} from "@/features/panels/inovaCultura/inovaSelecionadosBolhas";
import { useInovaCulturaDashboard } from "@/components/InovaCulturaDashboard/useInovaCulturaDashboard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  PROTO_GAP,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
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
import { cn } from "@/lib/utils";

const LAYOUT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;
const GRID_CLASS = `grid grid-cols-2 ${PROTO_GAP} max-[700px]:grid-cols-1`;

export type InovaCulturaDashboardProps = {
  data: InovaCulturaPanelData;
  filters: InovaFilters;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
  macroTheme?: string;
  updatedAt?: string;
};

type InovaCardsViewProps = {
  dashboard: ReturnType<typeof useInovaCulturaDashboard>;
  state: ProtoCardState;
  onRetry: () => void;
};

// O que o tamanho do círculo de selecionados mede, na tela e no cartaz.
const legendaSelecionados = (medida: InovaMedidaBolha) => [
  {
    label:
      medida === "valorTotal"
        ? INOVA_CULTURA_LEGENDA_BOLHAS.valorTotal
        : INOVA_CULTURA_LEGENDA_BOLHAS.selecionados,
    color: INOVA_BOLHA_COR,
  },
];

// Dica do mapa de selecionados: os "Detalhes do projeto" da UF sob o
// ponteiro; UF sem projeto fica com a dica padrão do mapa.
const projetosTooltip =
  (dashboard: InovaCardsViewProps["dashboard"]) =>
  (target: PanelMapTooltipTarget) => {
    const projetos = dashboard.mapa.projetos.get(target.code) ?? [];
    if (projetos.length === 0) return null;
    const estado =
      dashboard.ufOptions.find((opcao) => opcao.uf === target.code)?.nome ??
      target.name;

    return (
      <InovaProjetosTooltip
        at={target.at}
        estado={estado}
        projetos={projetos}
      />
    );
  };

// Os dois mapas lado a lado, iguais nas duas abas (revisão, item 1): inscritos
// em faixas de cor por UF e selecionados em círculos.
const InovaCulturaMaps = ({
  dashboard,
  state,
  onRetry,
}: InovaCardsViewProps) => {
  const { mapaCards, mapaRecorte, place } = dashboard;
  const { inscritos, selecionados } = mapaCards;

  return (
    <>
      <InovaEstadosMapCard
        titulo={INOVA_CULTURA_CARD_TITLES.inscritos}
        subtitulo={place}
        info={INOVA_CULTURA_INFO_MAPA.inscritos}
        valores={inscritos.valores}
        classes={inscritos.classes}
        valueLabel="Projetos inscritos"
        nomeNoCartaz="número de projetos inscritos por estado"
        {...mapaRecorte}
        state={state}
        onRetry={onRetry}
      />
      <InovaEstadosMapCard
        titulo={INOVA_CULTURA_CARD_TITLES.selecionados}
        subtitulo={place}
        info={INOVA_CULTURA_INFO_MAPA.selecionados[dashboard.filters.visao]}
        valores={selecionados.valores}
        classes={selecionados.classes}
        valueLabel="Projetos selecionados"
        bubbles={selecionados.bubbles}
        nomeNoCartaz="número de projetos selecionados por estado"
        legend={
          <MapLegend
            buckets={legendaSelecionados(selecionados.medida).map((item) => ({
              ...item,
              max: Infinity,
            }))}
          />
        }
        posterLegend={legendaSelecionados(selecionados.medida)}
        renderTooltip={projetosTooltip(dashboard)}
        {...mapaRecorte}
        state={state}
        onRetry={onRetry}
      />
    </>
  );
};

// Números, mapas e funil da aba aberta; o funil vai no fim, como no protótipo.
const InovaCulturaCards = ({
  dashboard,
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

// Área abaixo da barra: o painel da aba, a fonte dos dados e o botão do catálogo.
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
    <ProtoPanelFooter source={INOVA_CULTURA_SOURCE} catalogHref={catalogHref} />
  </div>
);

/**
 * Painel Inova Cultura no formato do protótipo: abas e filtros, números, dois
 * mapas por UF, o funil e o botão do catálogo. `failed`: a consulta falhou e
 * os cards mostram "Tentar de novo". `loading`: a página ainda carrega e os
 * cards mostram o esqueleto.
 *
 * @example <InovaCulturaDashboard data={panel} filters={filters} catalogHref="/catalog?category=cultura" />
 */
export const InovaCulturaDashboard = ({
  data,
  filters,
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
          state={state}
          onRetry={retry}
          catalogHref={catalogHref}
        />
      </ProtoCardMenuContext.Provider>
    </ProtoToneContext.Provider>
  );
};
