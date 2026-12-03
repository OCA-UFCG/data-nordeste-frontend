import type { MortalidadeCardProps } from "@/components/MortalidadeDashboard/mortalidadeCardProps";
import { MortalidadeBigNumbers } from "@/components/MortalidadeDashboard/MortalidadeBigNumbers";
import { MortalidadeEstadosCard } from "@/components/MortalidadeDashboard/MortalidadeEstadosCard";
import { MortalidadeMapCard } from "@/components/MortalidadeDashboard/MortalidadeMapCard";
import { MortalidadeRankingCard } from "@/components/MortalidadeDashboard/MortalidadeRankingCard";
import { MortalidadeSerieCard } from "@/components/MortalidadeDashboard/MortalidadeSerieCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { MortalidadeCardStates } from "@/features/panels/mortalidade/mortalidadeCardState";
import { MORTALIDADE_YEAR_RANGE } from "@/features/panels/mortalidade/mortalidadePanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type MortalidadeLayoutProps = Omit<MortalidadeCardProps, "state"> & {
  states: MortalidadeCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// O mapa à esquerda e, à direita, estados e municípios empilhados (`.al-c.mi-c`
// do protótipo, "Linha C · 4 + 4" do Figma); uma coluna abaixo de 1000 px.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

// No Figma, os dois cards da direita têm a mesma altura e, juntos, a do mapa.
// O `article` do ProtoCard não cresce sozinho: o invólucro o estica.
const STACK_ITEM = "flex flex-1 flex-col [&>article]:flex-1";

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<MortalidadeLayoutProps, "onReset" | "place">) => (
  <MortalidadeMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel de mortalidade infantil (`renderMortal` do protótipo): os
 * três números, a série e, lado a lado, o mapa e a pilha estados + municípios.
 *
 * @example <MortalidadeGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const MortalidadeGrids = ({
  states,
  ...props
}: Omit<MortalidadeLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <MortalidadeBigNumbers {...card} state={states.bigNumbers} />
      <MortalidadeSerieCard {...card} state={states.serie} />
      <div className={PAIR_GRID}>
        <MapCard {...props} states={states} />
        <div className={`flex flex-col ${PROTO_GAP}`}>
          <div className={STACK_ITEM}>
            <MortalidadeEstadosCard {...card} state={states.estados} />
          </div>
          <div className={STACK_ITEM}>
            <MortalidadeRankingCard {...card} state={states.municipios} />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Sem nascido vivo no território e ano escolhidos: o aviso com o atalho para
 * o padrão do painel e o mapa sozinho, como no PIB.
 *
 * @example <MortalidadeEmptyLayout data={panel} selection={filters} place="Parari (PB)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const MortalidadeEmptyLayout = ({
  onReset,
  ...props
}: MortalidadeLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(MORTALIDADE_YEAR_RANGE),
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
