import { IdhmBigNumbers } from "@/components/IdhmDashboard/IdhmBigNumbers";
import type { IdhmCardProps } from "@/components/IdhmDashboard/idhmCardProps";
import { IdhmMapCard } from "@/components/IdhmDashboard/IdhmMapCard";
import { IdhmSerieCard } from "@/components/IdhmDashboard/IdhmSerieCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { IdhmCardStates } from "@/features/panels/idhm/idhmCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type IdhmLayoutProps = Omit<IdhmCardProps, "state"> & {
  states: IdhmCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// `.al-c.id-c` do protótipo: a série e o mapa lado a lado, uma coluna só no
// celular; o card da série estica até a altura do mapa.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[700px]:grid-cols-1 ${PROTO_GAP}`;

const MapCard = ({
  data,
  place,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<IdhmLayoutProps, "onReset">) => (
  <IdhmMapCard
    data={data}
    place={place}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel do IDHM (`renderIdhm` do protótipo): os seis números do
 * município em cima; a evolução nos Censos e o mapa lado a lado embaixo.
 *
 * @example <IdhmGrids data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const IdhmGrids = ({
  states,
  ...props
}: Omit<IdhmLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <IdhmBigNumbers {...card} state={states.indicadores} />
      <div className={PAIR_GRID}>
        <IdhmSerieCard {...card} state={states.serie} />
        <MapCard {...props} states={states} />
      </div>
    </div>
  );
};

/**
 * Sem IDHM para o município e Censo escolhidos: o aviso com o atalho para o
 * padrão do painel e o mapa sozinho, como no protótipo (`noDataCard`).
 *
 * @example <IdhmEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const IdhmEmptyLayout = ({ onReset, ...props }: IdhmLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{ label: "Ver Recife (PE) · 2010", onClick: onReset }}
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
