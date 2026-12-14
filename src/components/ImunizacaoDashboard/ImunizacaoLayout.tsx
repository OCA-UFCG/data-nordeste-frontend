import type { ReactNode } from "react";
import { ImunizacaoAnoAviso } from "@/components/ImunizacaoDashboard/ImunizacaoAnoAviso";
import { ImunizacaoBigNumbers } from "@/components/ImunizacaoDashboard/ImunizacaoBigNumbers";
import type { ImunizacaoCardProps } from "@/components/ImunizacaoDashboard/imunizacaoCardProps";
import {
  ImunizacaoMapCard,
  type ImunizacaoMapView,
} from "@/components/ImunizacaoDashboard/ImunizacaoMapCard";
import { ImunizacaoPublicosCard } from "@/components/ImunizacaoDashboard/ImunizacaoPublicosCard";
import { ImunizacaoVacinasCard } from "@/components/ImunizacaoDashboard/ImunizacaoVacinasCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { ImunizacaoCardStates } from "@/features/panels/imunizacao/imunizacaoCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

// `selection`: os filtros pedidos (iguais a `data.filters` fora da navegação):
// o recorte do mapa já mostra o pedido, e o zoom o devolve pelo `onFiltersChange`.
export type ImunizacaoGridsProps = Omit<ImunizacaoCardProps, "state"> & {
  states: ImunizacaoCardStates;
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  mapView: ImunizacaoMapView;
};

// `resetLabel`: o atalho para o padrão ("Ver Nordeste · 2025").
export type ImunizacaoEmptyProps = ImunizacaoGridsProps & {
  onReset: () => void;
  resetLabel: string;
};

// Célula da grade: o card preenche a altura toda dela.
const Slot = ({ children }: { children: ReactNode }) => (
  <div className="flex min-w-0 flex-col [&>*]:flex-1">{children}</div>
);

// "Linha C · 4 + 4" do Figma: duas colunas iguais; uma coluna só até 1000 px,
// onde o mapa e a lista de 20 vacinas não cabem lado a lado.
const ROW_C = `grid grid-cols-2 ${PROTO_GAP} max-[1000px]:grid-cols-1`;

const MapSlot = (props: ImunizacaoGridsProps) => (
  <Slot>
    <ImunizacaoMapCard
      data={props.data}
      place={props.place}
      onRetry={props.onRetry}
      state={props.states.map}
      selection={props.selection}
      onFiltersChange={props.onFiltersChange}
      mapView={props.mapView}
    />
  </Slot>
);

/**
 * Grade do Figma da imunização: linha A (dois números), linha B (meta e doses
 * aplicadas por público-alvo) e linha C (mapa + cobertura por vacina). Num ano com
 * vacinas faltando, o aviso vem antes de tudo.
 *
 * @example <ImunizacaoGrids data={panel} place="Nordeste · 2025" states={states} selection={filters} onFiltersChange={request} mapView={mapView} onRetry={retry} />
 */
export const ImunizacaoGrids = (props: ImunizacaoGridsProps) => {
  const { states, data, place, onRetry } = props;
  const card = { data, place, onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <ImunizacaoAnoAviso ano={data.filters.ano} />
      <ImunizacaoBigNumbers {...card} state={states.bigNumbers} />
      <ImunizacaoPublicosCard {...card} state={states.publicos} />
      <div className={ROW_C}>
        <MapSlot {...props} />
        <Slot>
          <ImunizacaoVacinasCard {...card} state={states.vacinas} />
        </Slot>
      </div>
    </div>
  );
};

/**
 * Sem público-alvo no recorte: o aviso com o atalho para o padrão e o mapa
 * sozinho, como na alfabetização.
 *
 * @example <ImunizacaoEmptyLayout {...grids} onReset={reset} resetLabel="Ver Nordeste · 2025" />
 */
export const ImunizacaoEmptyLayout = ({
  onReset,
  resetLabel,
  ...props
}: ImunizacaoEmptyProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{ label: resetLabel, onClick: onReset }}
      >
        <b>ATENÇÃO:</b> não há dados de vacinação para <b>{props.place}</b>.
      </ProtoCardNotice>
    </article>
    <PanelMapNoDataProvider place={props.place}>
      <MapSlot {...props} />
    </PanelMapNoDataProvider>
  </div>
);
