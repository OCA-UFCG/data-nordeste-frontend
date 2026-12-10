import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";

/**
 * O que cada card da aba Ensino Superior recebe: os dados, o nome do
 * território (já formatado) e o estado de carregamento do card.
 *
 * @example <NivelAreasCard data={superior} place="Nordeste · Pernambuco" state="ok" onRetry={retry} />
 */
export type NivelSuperiorCardProps = {
  data: NivelInstrucaoSuperiorData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};
