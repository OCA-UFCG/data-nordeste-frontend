import type { CisternasCardProps } from "@/components/CisternasDashboard/cisternasCardProps";
import { CisternasAnoAviso } from "@/components/CisternasDashboard/CisternasAnoAviso";
import { CisternasBigNumbers } from "@/components/CisternasDashboard/CisternasBigNumbers";
import { CisternasEvolucaoCard } from "@/components/CisternasDashboard/CisternasEvolucaoCard";
import { CisternasMapCard } from "@/components/CisternasDashboard/CisternasMapCard";
import { CisternasMunicipiosCard } from "@/components/CisternasDashboard/CisternasMunicipiosCard";
import { CisternasUsoCard } from "@/components/CisternasDashboard/CisternasUsoCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { CisternasCardStates } from "@/features/panels/cisternas/cisternasCardState";
import { CISTERNAS_YEAR_RANGE } from "@/features/panels/cisternas/cisternasPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type CisternasLayoutProps = Omit<CisternasCardProps, "state"> & {
  states: CisternasCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// O mapa e a coluna da direita (rosca e municípios) lado a lado; abaixo de
// 1000 px vira uma coluna, na ordem do celular: mapa, uso, municípios.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<CisternasLayoutProps, "onReset" | "place">) => (
  <CisternasMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel de cisternas: os quatro números, a evolução por ano e, lado a
 * lado, o mapa à esquerda e, à direita, a rosca de uso sobre os municípios.
 *
 * @example <CisternasGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const CisternasGrids = ({
  states,
  ...props
}: Omit<CisternasLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <CisternasAnoAviso
        ano={props.data.filters.ano}
        mesReferencia={props.data.mesReferencia}
      />
      <CisternasBigNumbers {...card} state={states.bigNumbers} />
      <CisternasEvolucaoCard {...card} state={states.evolucao} />
      <div className={PAIR_GRID}>
        {/* Célula da grade: o card preenche a altura da célula, que a grade
        estica até a altura da coluna ao lado. */}
        <div className="flex min-w-0 flex-col [&>*]:flex-1">
          <MapCard {...props} states={states} />
        </div>
        <div className={`flex min-w-0 flex-col ${PROTO_GAP}`}>
          <CisternasUsoCard {...card} state={states.uso} />
          <CisternasMunicipiosCard {...card} state={states.municipios} />
        </div>
      </div>
    </div>
  );
};

/**
 * Sem cisterna no recorte e ano escolhidos: o aviso com o atalho para o padrão
 * do painel e o mapa sozinho, como na Saúde.
 * INTENTIONAL: o texto diz "nenhuma cisterna entregue", e não "não há dados".
 * A view traz uma linha por município e ano, e o total 0 vem informado pela
 * SESAN (ex.: Fortaleza, linhas "validado" com valor 0 de 2023 a 2026). O
 * Programa Cisternas atende só a zona rural, por isso capitais ficam em 0.
 *
 * @example <CisternasEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const CisternasEmptyLayout = ({
  onReset,
  ...props
}: CisternasLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(CISTERNAS_YEAR_RANGE),
          onClick: onReset,
        }}
      >
        <b>ATENÇÃO:</b> nenhuma cisterna entregue em{" "}
        <b>{`${props.place} · ${props.data.filters.ano}`}</b>. O Programa
        Cisternas atende famílias e escolas da zona rural.
      </ProtoCardNotice>
    </article>
    <PanelMapNoDataProvider
      place={`${props.place} · ${props.data.filters.ano}`}
    >
      <MapCard {...props} />
    </PanelMapNoDataProvider>
  </div>
);
