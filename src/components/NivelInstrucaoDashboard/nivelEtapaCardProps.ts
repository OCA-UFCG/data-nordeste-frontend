import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

/**
 * O que cada card de uma aba de etapa recebe: o nível (que escolhe textos e
 * classes), os dados, o nome do território (já formatado) e o estado de
 * carregamento do card. O card de áreas do Superior usa `Data` com as áreas.
 *
 * @example <NivelSerieCard nivel="medio" data={medio} place="Nordeste · Pernambuco" state="ok" onRetry={retry} />
 */
export type NivelEtapaCardProps<Data extends NivelEtapaData = NivelEtapaData> =
  {
    nivel: NivelKey;
    data: Data;
    place: string;
    state: ProtoCardState;
    onRetry: () => void;
  };
