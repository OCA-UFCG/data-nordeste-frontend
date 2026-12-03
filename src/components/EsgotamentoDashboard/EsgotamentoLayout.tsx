import type { EsgotamentoCardProps } from "@/components/EsgotamentoDashboard/esgotamentoCardProps";
import { EsgotamentoBigNumbers } from "@/components/EsgotamentoDashboard/EsgotamentoBigNumbers";
import { EsgotamentoMapCard } from "@/components/EsgotamentoDashboard/EsgotamentoMapCard";
import { EsgotamentoRankingCard } from "@/components/EsgotamentoDashboard/EsgotamentoRankingCard";
import { EsgotamentoSerieCard } from "@/components/EsgotamentoDashboard/EsgotamentoSerieCard";
import { EsgotamentoTiposCard } from "@/components/EsgotamentoDashboard/EsgotamentoTiposCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { EsgotamentoCardStates } from "@/features/panels/esgotamento/esgotamentoCardState";
import { ESGOTAMENTO_YEAR_RANGE } from "@/features/panels/esgotamento/esgotamentoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import {
  describeDefaultPlaceLabel,
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type EsgotamentoLayoutProps = Omit<EsgotamentoCardProps, "state"> & {
  states: EsgotamentoCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// Dois cards lado a lado (Figma: "Linha C"), uma coluna abaixo de 1000 px.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<EsgotamentoLayoutProps, "onReset" | "place">) => (
  <EsgotamentoMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel de esgotamento sanitário (Figma): os dois números; a série
 * e a rosca lado a lado; o mapa e o ranking lado a lado.
 *
 * @example <EsgotamentoGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const EsgotamentoGrids = ({
  states,
  ...props
}: Omit<EsgotamentoLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <EsgotamentoBigNumbers {...card} state={states.bigNumbers} />
      <div className={PAIR_GRID}>
        <EsgotamentoSerieCard {...card} state={states.serie} />
        <EsgotamentoTiposCard {...card} state={states.tipos} />
      </div>
      <div className={PAIR_GRID}>
        <MapCard {...props} states={states} />
        <EsgotamentoRankingCard
          {...card}
          place={describeTerritorialPlace(dropSelectedMunicipios(props.data))}
          state={states.ranking}
        />
      </div>
    </div>
  );
};

/**
 * Sem domicílio no território e ano escolhidos: o aviso com o atalho para o
 * padrão do painel e o mapa sozinho, como na Saúde.
 *
 * @example <EsgotamentoEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const EsgotamentoEmptyLayout = ({
  onReset,
  ...props
}: EsgotamentoLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(ESGOTAMENTO_YEAR_RANGE),
          onClick: onReset,
        }}
      >
        <b>ATENÇÃO:</b> não há dados para{" "}
        <b>{`${props.place} · ${props.data.filters.ano}`}</b>.
      </ProtoCardNotice>
    </article>
    <PanelMapNoDataProvider
      place={`${props.place} · ${props.data.filters.ano}`}
    >
      <MapCard {...props} />
    </PanelMapNoDataProvider>
  </div>
);
