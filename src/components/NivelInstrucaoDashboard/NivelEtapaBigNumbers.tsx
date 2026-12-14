"use client";

import type { ReactNode } from "react";
import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { NIVEL_ETAPA_INFO } from "@/components/NivelInstrucaoDashboard/nivelEtapaInfo";
import { NIVEL_ETAPA_TEXTS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_INSTRUCAO_ICON } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import { formatPctCurto } from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { formatPessoas } from "@/features/panels/format";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

/**
 * Os dois números do Figma, na ordem dele: adultos com o nível e a parte
 * deles no total de adultos ("13%", sem o ",0"). Sem adultos no recorte, os
 * valores ficam vazios.
 *
 * @example nivelEtapaBigNumbers(superior, "sup").map((cell) => cell.value) // ["4.494.747", "13%"]
 */
export const nivelEtapaBigNumbers = (
  { resumo, ...selection }: NivelEtapaData,
  nivel: NivelKey,
): ProtoStatCell[] => {
  const texts = NIVEL_ETAPA_TEXTS[nivel];
  const info = NIVEL_ETAPA_INFO[nivel];
  const caption = describeTerritorialSelection(selection, true);
  const cell = (label: string, text: ReactNode, value: string | null) => ({
    icon: NIVEL_INSTRUCAO_ICON,
    label,
    info: text,
    caption,
    value,
  });

  return [
    cell(
      texts.bigNumber,
      protoInfoContent(info.bigNumber),
      resumo ? formatPessoas(resumo.adultos) : null,
    ),
    cell(
      texts.bigNumberPct,
      protoInfoContent(info.bigNumberPct),
      resumo ? formatPctCurto(resumo.pct) : null,
    ),
  ];
};

/**
 * Linha dos números de uma aba de etapa: dois cards lado a lado, em
 * carrossel até 700 px (Figma `19429:209955`).
 *
 * @example <NivelEtapaBigNumbers nivel="medio" data={medio} state="ok" onRetry={retry} />
 */
export const NivelEtapaBigNumbers = ({
  nivel,
  data,
  state,
  onRetry,
}: Pick<NivelEtapaCardProps, "nivel" | "data" | "state" | "onRetry">) => (
  <ProtoStatCards
    label={NIVEL_ETAPA_TEXTS[nivel].statsLabel}
    variant="pair"
    cellStyle="bigNumber"
    cells={nivelEtapaBigNumbers(data, nivel)}
    state={state}
    onRetry={onRetry}
  />
);
