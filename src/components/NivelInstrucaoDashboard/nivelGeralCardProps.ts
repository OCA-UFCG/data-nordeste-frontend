import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { NivelInstrucaoGeralData } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";

/**
 * O que cada card da aba Geral recebe: os dados, o nome do território (já
 * formatado, "Nordeste") e o estado de carregamento do card. Cada card põe o
 * ano no próprio subtítulo ("Nordeste · 2022").
 *
 * @example <NivelDonutCard data={geral} place="Nordeste" state="ok" onRetry={retry} />
 */
export type NivelGeralCardProps = {
  data: NivelInstrucaoGeralData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
};
