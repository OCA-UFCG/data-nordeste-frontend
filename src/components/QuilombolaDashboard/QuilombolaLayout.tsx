import type { ReactNode } from "react";
import { QuilombolaBigNumber } from "@/components/QuilombolaDashboard/QuilombolaBigNumber";
import type { QuilombolaCardProps } from "@/components/QuilombolaDashboard/quilombolaCardProps";
import { QuilombolaMapCard } from "@/components/QuilombolaDashboard/QuilombolaMapCard";
import {
  QuilombolaPiramideCard,
  QuilombolaSexoCard,
} from "@/components/QuilombolaDashboard/QuilombolaPerfilCards";
import {
  QuilombolaMunicipiosCard,
  QuilombolaPercentualCard,
} from "@/components/QuilombolaDashboard/QuilombolaRankingCards";
import { QuilombolaTerritorioCard } from "@/components/QuilombolaDashboard/QuilombolaTerritorioCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { QuilombolaCardStates } from "@/features/panels/quilombola/quilombolaCardState";
import { QUILOMBOLA_YEAR_RANGE } from "@/features/panels/quilombola/quilombolaPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

type QuilombolaLayoutProps = Omit<QuilombolaCardProps, "state"> & {
  states: QuilombolaCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa mostra
  // o pedido e o devolve, trocado pelo zoom ou pelo clique, a `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  onReset: () => void;
};

// Célula da grade: a coluna ou linha ocupa a altura toda, e o card a preenche.
const Slot = ({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) => (
  <div className={`flex min-w-0 flex-col [&>*]:flex-1 ${className}`}>
    {children}
  </div>
);

// `.dg` do protótipo, a mesma grade do Perfil: número, municípios e mapa em
// cima, sexo e pirâmide embaixo. Abaixo de 1000 px vira uma coluna só, na
// ordem do celular do protótipo (número, municípios, mapa, sexo, pirâmide).
const TOP_GRID = `grid grid-cols-[360px_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] ${PROTO_GAP} items-stretch [grid-template-areas:'bn_map'_'mun_map'_'sex_age'] max-[1000px]:flex max-[1000px]:flex-col`;

// `.dg2` do protótipo: percentual por município e a rosca, lado a lado.
const BOTTOM_GRID = `mt-6 grid grid-cols-2 max-[1000px]:flex max-[1000px]:flex-col max-[700px]:mt-4 ${PROTO_GAP}`;

const MapCard = ({
  data,
  selection,
  states,
  onFiltersChange,
  onRetry,
}: Omit<QuilombolaLayoutProps, "onReset" | "place">) => (
  <QuilombolaMapCard
    data={data}
    selection={selection}
    onFiltersChange={onFiltersChange}
    state={states.map}
    onRetry={onRetry}
  />
);

/**
 * Grade do painel da população quilombola (`.dg` e `.dg2` do protótipo): o
 * número de destaque, os municípios, o mapa, sexo, pirâmide, o percentual por
 * município e a residência em território.
 *
 * @example <QuilombolaGrids data={panel} selection={filters} place="Nordeste" states={states} onRetry={retry} onFiltersChange={request} />
 */
export const QuilombolaGrids = ({
  states,
  ...props
}: Omit<QuilombolaLayoutProps, "onReset">) => {
  const card = { data: props.data, place: props.place, onRetry: props.onRetry };

  return (
    <div>
      <div className={TOP_GRID}>
        <Slot className="[grid-area:bn] max-[1000px]:order-1">
          <QuilombolaBigNumber {...card} state={states.bigNumber} />
        </Slot>
        <Slot className="[grid-area:mun] max-[1000px]:order-2">
          <QuilombolaMunicipiosCard {...card} state={states.municipios} />
        </Slot>
        <Slot className="[grid-area:map] max-[1000px]:order-3">
          <MapCard {...props} states={states} />
        </Slot>
        <Slot className="[grid-area:sex] max-[1000px]:order-4">
          <QuilombolaSexoCard {...card} state={states.sexo} />
        </Slot>
        <Slot className="[grid-area:age] max-[1000px]:order-5">
          <QuilombolaPiramideCard {...card} state={states.piramide} />
        </Slot>
      </div>
      <div className={BOTTOM_GRID}>
        <Slot className="">
          <QuilombolaPercentualCard {...card} state={states.percentual} />
        </Slot>
        <Slot className="">
          <QuilombolaTerritorioCard {...card} state={states.territorio} />
        </Slot>
      </div>
    </div>
  );
};

/**
 * Sem pessoa quilombola no território escolhido: o aviso com o atalho para o
 * padrão do painel e o mapa sozinho, como no PIB.
 *
 * @example <QuilombolaEmptyLayout data={panel} selection={filters} place="Recife (PE)" states={states} onRetry={retry} onFiltersChange={request} onReset={reset} />
 */
export const QuilombolaEmptyLayout = ({
  onReset,
  ...props
}: QuilombolaLayoutProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: describeDefaultPlaceLabel(QUILOMBOLA_YEAR_RANGE),
          onClick: onReset,
        }}
      >
        <b>ATENÇÃO:</b> não há dados para{" "}
        <b>{`${props.place} · ${props.data.filters.ano}`}</b>.
      </ProtoCardNotice>
    </article>
    <QuilombolaMunicipiosCard
      data={props.data}
      place={props.place}
      state={props.states.municipios}
      onRetry={props.onRetry}
    />
    <PanelMapNoDataProvider
      place={`${props.place} · ${props.data.filters.ano}`}
    >
      <MapCard {...props} />
    </PanelMapNoDataProvider>
  </div>
);
