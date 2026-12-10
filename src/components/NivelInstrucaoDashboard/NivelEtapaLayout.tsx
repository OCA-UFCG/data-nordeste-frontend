import type { ReactNode } from "react";
import { NivelCorIdadeCard } from "@/components/NivelInstrucaoDashboard/NivelCorIdadeCard";
import { NivelEmptyNotice } from "@/components/NivelInstrucaoDashboard/NivelEmptyNotice";
import { NivelEtapaBigNumbers } from "@/components/NivelInstrucaoDashboard/NivelEtapaBigNumbers";
import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { NivelMapCard } from "@/components/NivelInstrucaoDashboard/NivelMapCard";
import { NivelSerieCard } from "@/components/NivelInstrucaoDashboard/NivelSerieCard";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { NivelEtapaCardStates } from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import {
  type TerritorialFilters,
  withYear,
} from "@/features/panels/territorialFilters";

export type NivelEtapaGridsProps = Omit<NivelEtapaCardProps, "state"> & {
  states: NivelEtapaCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa
  // mostra o pedido e devolve o zoom ou o clique pelo `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;

  // Card embaixo do gráfico por idade, na coluna da direita: o Ensino
  // Superior põe as áreas de formação; as outras etapas não têm.
  belowCorIdade?: ReactNode;
};

// Duas colunas que viram uma abaixo de 1000 px, como no analfabetismo.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

// Coluna da direita: cor/idade em cima e, no Superior, as áreas embaixo; o
// último card estica até a altura do mapa (sem as áreas, o próprio gráfico
// por idade, como no Figma das outras etapas).
const STACK = `flex min-w-0 flex-col [&>*:last-child]:flex-1 ${PROTO_GAP}`;

const MapCard = (props: NivelEtapaGridsProps) => (
  <NivelMapCard
    nivel={props.nivel}
    data={props.data}
    selection={props.selection}
    onFiltersChange={props.onFiltersChange}
    state={props.states.map}
    onRetry={props.onRetry}
  />
);

/**
 * Grade de uma aba de etapa (Figma `19429:209565`; com as áreas, o Ensino
 * Superior `19429:209955`): os dois números e a série dos censos na largura
 * toda; o mapa à esquerda e, à direita, cor ou raça por idade sobre o
 * `belowCorIdade`.
 *
 * @example <NivelEtapaGrids nivel="medio" data={medio} place="Nordeste" states={states} selection={filters} onFiltersChange={request} onRetry={retry} />
 */
export const NivelEtapaGrids = (props: NivelEtapaGridsProps) => {
  const { nivel, data, place, onRetry, states } = props;
  const card = { nivel, data, place, onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <NivelEtapaBigNumbers {...card} state={states.bigNumbers} />
      <NivelSerieCard {...card} state={states.serie} />
      <div className={PAIR_GRID}>
        <MapCard {...props} />
        <div className={STACK}>
          <NivelCorIdadeCard
            {...card}
            state={states.corIdade}
            fill={!props.belowCorIdade}
          />
          {props.belowCorIdade}
        </div>
      </div>
    </div>
  );
};

/**
 * Sem adultos no recorte: o aviso com o atalho para o padrão e o mapa
 * sozinho, que segue pintando a área inteira, como no analfabetismo.
 *
 * @example <NivelEtapaEmptyLayout {...grids} onReset={reset} />
 */
export const NivelEtapaEmptyLayout = ({
  onReset,
  ...props
}: NivelEtapaGridsProps & { onReset: () => void }) => {
  const placeYear = withYear(props.place, props.data.filters.ano);

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <NivelEmptyNotice placeYear={placeYear} onReset={onReset} />
      <PanelMapNoDataProvider place={placeYear}>
        <MapCard {...props} />
      </PanelMapNoDataProvider>
    </div>
  );
};
