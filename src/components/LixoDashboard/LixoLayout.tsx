import type { ReactNode } from "react";
import { LixoBigNumbers } from "@/components/LixoDashboard/LixoBigNumbers";
import type { LixoCardProps } from "@/components/LixoDashboard/lixoCardProps";
import { LixoDestinosCard } from "@/components/LixoDashboard/LixoDestinosCard";
import { LixoMapCard } from "@/components/LixoDashboard/LixoMapCard";
import { LixoMunicipiosCard } from "@/components/LixoDashboard/LixoMunicipiosCard";
import { LixoSerieCard } from "@/components/LixoDashboard/LixoSerieCard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { LixoCardStates } from "@/features/panels/lixo/lixoCardState";
import {
  type TerritorialFilters,
  withYear,
} from "@/features/panels/territorialFilters";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";

// `selection`: os filtros pedidos (iguais a `data.filters` fora da navegação):
// o recorte do mapa já mostra o pedido, e o zoom o devolve pelo `onFiltersChange`.
export type LixoGridsProps = Omit<LixoCardProps, "state"> & {
  states: LixoCardStates;
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
};

// `resetLabel`: o atalho para o padrão ("Ver Nordeste · 2022").
export type LixoEmptyProps = LixoGridsProps & {
  onReset: () => void;
  resetLabel: string;
};

// Célula da grade: o card preenche a altura toda dela.
const Slot = ({ children }: { children: ReactNode }) => (
  <div className="flex min-w-0 flex-col [&>*]:flex-1">{children}</div>
);

// Linhas B e C do Figma: duas colunas iguais; uma coluna só até 1000 px, onde
// a rosca com a legenda e o mapa ao lado da lista não cabem.
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1000px]:grid-cols-1`;

const MapSlot = (props: LixoGridsProps) => (
  <Slot>
    <LixoMapCard
      data={props.data}
      onRetry={props.onRetry}
      state={props.states.map}
      selection={props.selection}
      onFiltersChange={props.onFiltersChange}
    />
  </Slot>
);

/**
 * Grade do Figma do destino do lixo: linha A (dois números), linha B (série
 * dos censos e rosca dos destinos) e linha C (mapa + destino por município).
 *
 * @example <LixoGrids data={panel} place="Nordeste" states={states} selection={filters} onFiltersChange={request} onRetry={retry} />
 */
export const LixoGrids = (props: LixoGridsProps) => {
  const { states, data, place, onRetry } = props;
  const card = { data, place, onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <LixoBigNumbers {...card} state={states.bigNumbers} />
      <div className={ROW}>
        <Slot>
          <LixoSerieCard {...card} state={states.serie} />
        </Slot>
        <Slot>
          <LixoDestinosCard {...card} state={states.destinos} />
        </Slot>
      </div>
      <div className={ROW}>
        <MapSlot {...props} />
        <Slot>
          <LixoMunicipiosCard {...card} state={states.municipios} />
        </Slot>
      </div>
    </div>
  );
};

/**
 * Sem domicílios no recorte: o aviso com o atalho para o padrão e o mapa
 * sozinho, como na imunização.
 *
 * @example <LixoEmptyLayout {...grids} onReset={reset} resetLabel="Ver Nordeste · 2022" />
 */
export const LixoEmptyLayout = ({
  onReset,
  resetLabel,
  ...props
}: LixoEmptyProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{ label: resetLabel, onClick: onReset }}
      >
        <b>ATENÇÃO:</b> não há dados de destino do lixo para{" "}
        <b>{withYear(props.place, props.data.filters.ano)}</b>.
      </ProtoCardNotice>
    </article>
    <PanelMapNoDataProvider
      place={withYear(props.place, props.data.filters.ano)}
    >
      <MapSlot {...props} />
    </PanelMapNoDataProvider>
  </div>
);
