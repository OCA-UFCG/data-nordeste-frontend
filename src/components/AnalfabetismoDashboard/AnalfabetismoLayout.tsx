import { AnalfabetismoBigNumber } from "@/components/AnalfabetismoDashboard/AnalfabetismoBigNumber";
import type { AnalfabetismoCardProps } from "@/components/AnalfabetismoDashboard/analfabetismoCardProps";
import { AnalfabetismoCorIdadeCard } from "@/components/AnalfabetismoDashboard/AnalfabetismoCorIdadeCard";
import { AnalfabetismoMapCard } from "@/components/AnalfabetismoDashboard/AnalfabetismoMapCard";
import { AnalfabetismoMetaCard } from "@/components/AnalfabetismoDashboard/AnalfabetismoMetaCard";
import { AnalfabetismoPorteCard } from "@/components/AnalfabetismoDashboard/AnalfabetismoPorteCard";
import { AnalfabetismoSerieCard } from "@/components/AnalfabetismoDashboard/AnalfabetismoSerieCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { AnalfabetismoCardStates } from "@/features/panels/analfabetismo/analfabetismoCardState";
import { ANALFABETISMO_YEAR_RANGE } from "@/features/panels/analfabetismo/analfabetismoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type AnalfabetismoLayoutProps = Omit<AnalfabetismoCardProps, "state"> & {
  states: AnalfabetismoCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// Duas colunas que viram uma abaixo de 1000 px (`.al-c` do protótipo).
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;
const STACK = `flex min-w-0 flex-col [&>*:last-child]:flex-1 ${PROTO_GAP}`;

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<AnalfabetismoLayoutProps, "onReset" | "place">) => (
  <AnalfabetismoMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel de analfabetismo (`renderAnalf` do protótipo): o número de
 * destaque e o porte ao lado do mapa; a meta e a série dos censos lado a lado;
 * cor ou raça na largura toda, por último (ordem do Figma, 01/12).
 *
 * @example <AnalfabetismoGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const AnalfabetismoGrids = ({
  states,
  ...props
}: Omit<AnalfabetismoLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <div className={PAIR_GRID}>
        <div className={STACK}>
          <AnalfabetismoBigNumber {...card} state={states.bigNumber} />
          <AnalfabetismoPorteCard {...card} state={states.porte} />
        </div>
        <MapCard {...props} states={states} />
      </div>
      <div className={PAIR_GRID}>
        <AnalfabetismoMetaCard {...card} state={states.meta} />
        <AnalfabetismoSerieCard {...card} state={states.serie} />
      </div>
      <AnalfabetismoCorIdadeCard {...card} state={states.corIdade} />
    </div>
  );
};

/**
 * Sem ninguém de 15 anos ou mais no território e ano escolhidos: o aviso com
 * o atalho para o padrão do painel e o mapa sozinho, como no PIB.
 *
 * @example <AnalfabetismoEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const AnalfabetismoEmptyLayout = ({
  onReset,
  ...props
}: AnalfabetismoLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(ANALFABETISMO_YEAR_RANGE),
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
