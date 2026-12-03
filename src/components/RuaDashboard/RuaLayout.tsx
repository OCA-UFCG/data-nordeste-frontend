import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import { RuaBigNumbers } from "@/components/RuaDashboard/RuaBigNumbers";
import { RuaColumnsCard } from "@/components/RuaDashboard/RuaColumnsCard";
import type { RuaCardProps } from "@/components/RuaDashboard/ruaCardProps";
import { RuaMapCard } from "@/components/RuaDashboard/RuaMapCard";
import { RuaPerfilCard } from "@/components/RuaDashboard/RuaPerfilCard";
import { RuaRankingCard } from "@/components/RuaDashboard/RuaRankingCard";
import { RuaRendaCard } from "@/components/RuaDashboard/RuaRendaCard";
import type { RuaCardStates } from "@/features/panels/rua/ruaCardState";
import { RUA_YEAR_RANGE } from "@/features/panels/rua/ruaPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type RuaLayoutProps = Omit<RuaCardProps, "state"> & {
  states: RuaCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// Duas colunas que viram uma abaixo de 1000 px (`.al-c` do protótipo).
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

// Renda e top 5 empilhados ao lado do mapa (`.al-stack`); os dois crescem
// para a coluna acabar junto com o mapa.
const STACK = `flex min-w-0 flex-col [&>*]:flex-1 ${PROTO_GAP}`;

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<RuaLayoutProps, "onReset" | "place">) => (
  <RuaMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel de população em situação de rua (`renderRua` do
 * protótipo): os dois números; famílias e pessoas ao lado do perfil; o Bolsa
 * Família na largura toda; o mapa ao lado da renda e do top 5 empilhados.
 *
 * @example <RuaGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const RuaGrids = ({
  states,
  ...props
}: Omit<RuaLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <RuaBigNumbers {...card} state={states.bigNumbers} />
      <div className={PAIR_GRID}>
        <RuaColumnsCard
          {...card}
          chartKey="familiasPessoas"
          state={states.familiasPessoas}
        />
        <RuaPerfilCard {...card} state={states.perfil} />
      </div>
      <RuaColumnsCard
        {...card}
        chartKey="bolsaFamilia"
        state={states.bolsaFamilia}
      />
      <div className={PAIR_GRID}>
        <MapCard {...props} states={states} />
        <div className={STACK}>
          <RuaRendaCard {...card} state={states.renda} />
          <RuaRankingCard
            data={props.data}
            onRetry={props.onRetry}
            state={states.ranking}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Sem pessoa em situação de rua no território e ano escolhidos: o aviso com
 * o atalho para o padrão do painel e o mapa sozinho, como no Saúde.
 *
 * @example <RuaEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const RuaEmptyLayout = ({ onReset, ...props }: RuaLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(RUA_YEAR_RANGE),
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
