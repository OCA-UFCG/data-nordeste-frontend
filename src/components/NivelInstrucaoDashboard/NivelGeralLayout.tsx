import type { ReactNode } from "react";
import { NivelDonutCard } from "@/components/NivelInstrucaoDashboard/NivelDonutCard";
import { NivelEmptyNotice } from "@/components/NivelInstrucaoDashboard/NivelEmptyNotice";
import type { NivelGeralCardProps } from "@/components/NivelInstrucaoDashboard/nivelGeralCardProps";
import { NivelMunicipiosCard } from "@/components/NivelInstrucaoDashboard/NivelMunicipiosCard";
import { NivelSexoCard } from "@/components/NivelInstrucaoDashboard/NivelSexoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { NivelGeralCardStates } from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import { withYear } from "@/features/panels/territorialFilters";

export type NivelGeralGridsProps = Omit<NivelGeralCardProps, "state"> & {
  states: NivelGeralCardStates;
};

// Célula da grade: o card preenche a altura toda dela.
const Slot = ({ children }: { children: ReactNode }) => (
  <div className="flex min-w-0 flex-col [&>*]:flex-1">{children}</div>
);

// Duas colunas iguais; uma só até 1000 px, como no lixo e no Figma mobile.
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1000px]:grid-cols-1`;

/**
 * Grade da aba Geral (Figma `19429:209438`): a rosca dos níveis na largura
 * toda e, abaixo, sexo e municípios lado a lado.
 *
 * @example <NivelGeralGrids data={geral} place="Nordeste" states={states} onRetry={retry} />
 */
export const NivelGeralGrids = ({ states, ...card }: NivelGeralGridsProps) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <NivelDonutCard {...card} state={states.niveis} />
    <div className={ROW}>
      <Slot>
        <NivelSexoCard {...card} state={states.sexo} />
      </Slot>
      <Slot>
        <NivelMunicipiosCard {...card} state={states.municipios} />
      </Slot>
    </div>
  </div>
);

/**
 * Aba Geral sem adultos no recorte: só o aviso com o atalho para o padrão.
 * A aba não tem mapa para mostrar sozinho, como o lixo e o analfabetismo.
 *
 * @example <NivelGeralEmptyLayout data={geral} place="Recife (PE)" onReset={reset} />
 */
export const NivelGeralEmptyLayout = ({
  data,
  place,
  onReset,
}: Pick<NivelGeralCardProps, "data" | "place"> & { onReset: () => void }) => (
  <NivelEmptyNotice
    placeYear={withYear(place, data.filters.ano)}
    onReset={onReset}
  />
);
