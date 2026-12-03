import type { SaudeCardProps } from "@/components/SaudeDashboard/saudeCardProps";
import { SaudeBigNumbers } from "@/components/SaudeDashboard/SaudeBigNumbers";
import { SaudeEvolucaoCard } from "@/components/SaudeDashboard/SaudeEvolucaoCard";
import { SaudeMapCard } from "@/components/SaudeDashboard/SaudeMapCard";
import { SaudeTiposCard } from "@/components/SaudeDashboard/SaudeTiposCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { SaudeCardStates } from "@/features/panels/saude/saudeCardState";
import { SAUDE_YEAR_RANGE } from "@/features/panels/saude/saudePanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type SaudeLayoutProps = Omit<SaudeCardProps, "state"> & {
  states: SaudeCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// O mapa e os tipos lado a lado (`.al-c.sa-c`), uma coluna abaixo de 1000 px.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<SaudeLayoutProps, "onReset" | "place">) => (
  <SaudeMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel de estabelecimentos de saúde (`renderSaude` do protótipo):
 * os quatro números, a evolução por ano e, lado a lado, o mapa e os tipos.
 *
 * @example <SaudeGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const SaudeGrids = ({
  states,
  ...props
}: Omit<SaudeLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <SaudeBigNumbers {...card} state={states.bigNumbers} />
      <SaudeEvolucaoCard {...card} state={states.evolucao} />
      <div className={PAIR_GRID}>
        <MapCard {...props} states={states} />
        <SaudeTiposCard {...card} state={states.tipos} />
      </div>
    </div>
  );
};

/**
 * Sem estabelecimento no território e ano escolhidos: o aviso com o atalho
 * para o padrão do painel e o mapa sozinho, como no PIB.
 *
 * @example <SaudeEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const SaudeEmptyLayout = ({ onReset, ...props }: SaudeLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(SAUDE_YEAR_RANGE),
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
