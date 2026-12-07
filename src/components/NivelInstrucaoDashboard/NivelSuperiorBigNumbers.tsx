"use client";

import {
  NIVEL_SUPERIOR_CARD_INFO,
  NIVEL_SUPERIOR_CARD_TITLES,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_INSTRUCAO_ICON } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import type { NivelSuperiorCardProps } from "@/components/NivelInstrucaoDashboard/nivelSuperiorCardProps";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { formatPctCurto } from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import { formatPessoas } from "@/features/panels/format";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

type BigNumberKey = "bigNumber" | "bigNumberPct";

/**
 * Os dois números do Figma, na ordem dele: adultos com superior completo e a
 * parte deles no total de adultos ("13%", sem o ",0"). Sem adultos no
 * recorte, os valores ficam vazios.
 *
 * @example nivelSuperiorBigNumbers(superior).map((cell) => cell.value) // ["4.494.747", "13%"]
 */
export const nivelSuperiorBigNumbers = ({
  resumo,
  ...selection
}: NivelInstrucaoSuperiorData): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(selection, true);
  const cell = (key: BigNumberKey, value: string | null): ProtoStatCell => ({
    icon: NIVEL_INSTRUCAO_ICON,
    label: NIVEL_SUPERIOR_CARD_TITLES[key],
    info: NIVEL_SUPERIOR_CARD_INFO[key],
    caption,
    value,
  });

  return [
    cell("bigNumber", resumo ? formatPessoas(resumo.adultos) : null),
    cell("bigNumberPct", resumo ? formatPctCurto(resumo.pct) : null),
  ];
};

/**
 * Linha dos números da aba Ensino Superior: dois cards lado a lado, em
 * carrossel até 700 px (Figma `19429:209955`).
 *
 * @example <NivelSuperiorBigNumbers data={superior} state="ok" onRetry={retry} />
 */
export const NivelSuperiorBigNumbers = ({
  data,
  state,
  onRetry,
}: Pick<NivelSuperiorCardProps, "data" | "state" | "onRetry">) => (
  <ProtoStatCards
    label="Números do ensino superior"
    variant="pair"
    cellStyle="bigNumber"
    cells={nivelSuperiorBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);
