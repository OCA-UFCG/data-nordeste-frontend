import { NivelAreasCard } from "@/components/NivelInstrucaoDashboard/NivelAreasCard";
import { NivelCorIdadeCard } from "@/components/NivelInstrucaoDashboard/NivelCorIdadeCard";
import { NivelEmptyNotice } from "@/components/NivelInstrucaoDashboard/NivelEmptyNotice";
import { NivelMapCard } from "@/components/NivelInstrucaoDashboard/NivelMapCard";
import { NivelSerieCard } from "@/components/NivelInstrucaoDashboard/NivelSerieCard";
import { NivelEtapaBigNumbers } from "@/components/NivelInstrucaoDashboard/NivelEtapaBigNumbers";
import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { PanelMapNoDataProvider } from "@/components/PanelMap/PanelMapNoData";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { NivelSuperiorCardStates } from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import {
  type TerritorialFilters,
  withYear,
} from "@/features/panels/territorialFilters";

export type NivelSuperiorGridsProps = Omit<
  NivelEtapaCardProps<NivelInstrucaoSuperiorData>,
  "state" | "nivel"
> & {
  states: NivelSuperiorCardStates;

  // Filtros pedidos (iguais a `data.filters` fora da navegação): o mapa
  // mostra o pedido e devolve o zoom ou o clique pelo `onFiltersChange`.
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
};

// Duas colunas que viram uma abaixo de 1000 px, como no analfabetismo.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

// Coluna da direita: cor/idade em cima, áreas embaixo, esticada até a altura
// do mapa.
const STACK = `flex min-w-0 flex-col [&>*:last-child]:flex-1 ${PROTO_GAP}`;

const MapCard = (props: NivelSuperiorGridsProps) => (
  <NivelMapCard
    nivel="sup"
    data={props.data}
    selection={props.selection}
    onFiltersChange={props.onFiltersChange}
    state={props.states.map}
    onRetry={props.onRetry}
  />
);

/**
 * Grade da aba Ensino Superior (Figma `19429:209955`): os dois números e a
 * série dos censos na largura toda; o mapa à esquerda e, à direita, cor ou
 * raça por idade sobre as áreas de formação.
 *
 * @example <NivelSuperiorGrids data={superior} place="Nordeste" states={states} selection={filters} onFiltersChange={request} onRetry={retry} />
 */
export const NivelSuperiorGrids = (props: NivelSuperiorGridsProps) => {
  const { data, place, onRetry, states } = props;
  const card = { data, place, onRetry };
  const etapa = { ...card, nivel: "sup" as const };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <NivelEtapaBigNumbers {...etapa} state={states.bigNumbers} />
      <NivelSerieCard {...etapa} state={states.serie} />
      <div className={PAIR_GRID}>
        <MapCard {...props} />
        <div className={STACK}>
          <NivelCorIdadeCard {...etapa} state={states.corIdade} />
          <NivelAreasCard {...card} state={states.areas} />
        </div>
      </div>
    </div>
  );
};

/**
 * Sem adultos no recorte: o aviso com o atalho para o padrão e o mapa
 * sozinho, que segue pintando a área inteira, como no analfabetismo.
 *
 * @example <NivelSuperiorEmptyLayout {...grids} onReset={reset} />
 */
export const NivelSuperiorEmptyLayout = ({
  onReset,
  ...props
}: NivelSuperiorGridsProps & { onReset: () => void }) => {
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
