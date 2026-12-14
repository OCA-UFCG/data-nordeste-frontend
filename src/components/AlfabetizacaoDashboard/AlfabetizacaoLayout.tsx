import type { ReactNode } from "react";
import { AlfabetizacaoBigNumbers } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoBigNumbers";
import type { AlfabetizacaoCardProps } from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { AlfabetizacaoComparativoCard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoComparativoCard";
import { AlfabetizacaoEstadosCard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoEstadosCard";
import { AlfabetizacaoFaixasCard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoFaixasCard";
import {
  AlfabetizacaoMapCard,
  type AlfabetizacaoMapView,
} from "@/components/AlfabetizacaoDashboard/AlfabetizacaoMapCard";
import { AlfabetizacaoSerieCard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoSerieCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { AlfabetizacaoCardStates } from "@/features/panels/alfabetizacao/alfabetizacaoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

// `selection`: os filtros pedidos (iguais a `data.filters` fora da navegação):
// o recorte do mapa já mostra o pedido, e o zoom o devolve pelo `onFiltersChange`.
type MapControl = {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  mapView: AlfabetizacaoMapView;
};

// `withSerie`: o painel tem mais de um censo (indígena) e mostra a série
// histórica ao lado do comparativo.
export type AlfabetizacaoGridsProps = Omit<AlfabetizacaoCardProps, "state"> &
  MapControl & { states: AlfabetizacaoCardStates; withSerie: boolean };

// `resetLabel`: o atalho para o padrão ("Ver Nordeste · 2022").
export type AlfabetizacaoEmptyProps = AlfabetizacaoGridsProps & {
  onReset: () => void;
  resetLabel: string;
};

// Célula da grade: o card preenche a altura toda dela.
const Slot = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div className={`flex min-w-0 flex-col [&>*]:flex-1 ${className}`}>
    {children}
  </div>
);

// Linhas "4 + 4" do Figma: duas colunas iguais; uma coluna só até 700 px (`.al-c`).
const ROW_C = `grid grid-cols-2 ${PROTO_GAP} max-[700px]:flex max-[700px]:flex-col`;

const MapSlot = (props: AlfabetizacaoGridsProps) => (
  <Slot>
    <AlfabetizacaoMapCard
      data={props.data}
      place={props.place}
      texts={props.texts}
      onRetry={props.onRetry}
      state={props.states.map}
      selection={props.selection}
      onFiltersChange={props.onFiltersChange}
      mapView={props.mapView}
    />
  </Slot>
);

type CardBase = Pick<
  AlfabetizacaoCardProps,
  "data" | "place" | "texts" | "onRetry"
>;

// Quilombola: o comparativo na largura toda. Indígena (Figma "Linha C · 4 +
// 4"): a série histórica à esquerda e o comparativo à direita.
const ComparativoRow = ({
  card,
  states,
  withSerie,
}: {
  card: CardBase;
  states: AlfabetizacaoCardStates;
  withSerie: boolean;
}) => {
  const comparativo = (
    <AlfabetizacaoComparativoCard {...card} state={states.comparativo} />
  );

  if (!withSerie) return comparativo;

  return (
    <div className={ROW_C}>
      <Slot>
        <AlfabetizacaoSerieCard {...card} state={states.serie} />
      </Slot>
      <Slot>{comparativo}</Slot>
    </div>
  );
};

/**
 * Grade dos Figmas de alfabetização: linha A (dois números), o comparativo
 * (com a série histórica ao lado, quando há) e a linha C (mapa + pilha).
 *
 * @example <AlfabetizacaoGrids data={panel} place="Nordeste" texts={texts} withSerie={false} states={states} selection={filters} onFiltersChange={request} mapView={mapView} onRetry={retry} />
 */
export const AlfabetizacaoGrids = (props: AlfabetizacaoGridsProps) => {
  const { states, data, place, texts, onRetry, withSerie } = props;
  const card = { data, place, texts, onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <AlfabetizacaoBigNumbers {...card} state={states.bigNumbers} />
      <ComparativoRow card={card} states={states} withSerie={withSerie} />
      <div className={ROW_C}>
        <MapSlot {...props} />
        <div className={`flex min-w-0 flex-col ${PROTO_GAP}`}>
          <Slot>
            <AlfabetizacaoEstadosCard {...card} state={states.estados} />
          </Slot>
          <Slot>
            <AlfabetizacaoFaixasCard {...card} state={states.faixas} />
          </Slot>
        </div>
      </div>
    </div>
  );
};

/**
 * Sem a população do painel no recorte: o aviso com o atalho para o padrão e o
 * mapa sozinho, como no perfil demográfico.
 *
 * @example <AlfabetizacaoEmptyLayout {...grids} onReset={reset} resetLabel="Ver Nordeste · 2022" />
 */
export const AlfabetizacaoEmptyLayout = ({
  onReset,
  resetLabel,
  ...props
}: AlfabetizacaoEmptyProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{ label: resetLabel, onClick: onReset }}
      >
        <b>ATENÇÃO:</b> não há {props.texts.semPopulacao} para{" "}
        <b>{`${props.place} · ${props.data.filters.ano}`}</b>.
      </ProtoCardNotice>
    </article>
    {props.data.referenciaEstadual && (
      <AlfabetizacaoEstadosCard {...props} state={props.states.estados} />
    )}
    <PanelMapNoDataProvider
      place={`${props.place} · ${props.data.filters.ano}`}
    >
      <MapSlot {...props} />
    </PanelMapNoDataProvider>
  </div>
);
