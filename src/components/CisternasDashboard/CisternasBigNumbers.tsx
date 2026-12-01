"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import {
  CISTERNAS_BIG_NUMBER_INFO,
  CISTERNAS_BIG_NUMBER_LABELS,
} from "@/components/CisternasDashboard/cisternasTexts";
import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import { formatPessoas } from "@/features/panels/format";
import type {
  CisternasPanelData,
  CisternasResumo,
} from "@/features/panels/cisternas/cisternasPanel";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

// Chip do ícone no tom hídrico, como o `.bn .ico` do protótipo: fundo no
// accent-soft e ícone no accent-strong do tom.
const ICON_CLASS = "bg-(--proto-accent-soft) text-(--proto-accent-strong)";

// Os quatro números do painel, na ordem do Figma: o total e as três finalidades.
const CISTERNAS_BIG_NUMBER_KEYS = [
  "total",
  "abastecimento",
  "producao",
  "escolares",
] as const satisfies readonly (keyof CisternasResumo)[];

// Um ícone por número, como o `CI_BN` do protótipo navegável: casa (total),
// copo (1ª água), trator (2ª água) e escola.
const CISTERNAS_BIG_NUMBER_ICONS: Record<
  (typeof CISTERNAS_BIG_NUMBER_KEYS)[number],
  ProtoIconName
> = {
  total: "cihouse",
  abastecimento: "ciglass",
  producao: "citractor",
  escolares: "cischool",
};

/**
 * Os quatro números de destaque do recorte e ano. Sem cisterna no recorte, os
 * valores ficam vazios.
 *
 * @example cisternasBigNumbers(panel)[0].value // "1.278.849"
 */
export const cisternasBigNumbers = (
  data: CisternasPanelData,
): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(data, true);

  return CISTERNAS_BIG_NUMBER_KEYS.map((key) => ({
    icon: CISTERNAS_BIG_NUMBER_ICONS[key],
    label: CISTERNAS_BIG_NUMBER_LABELS[key],
    caption,
    info: CISTERNAS_BIG_NUMBER_INFO[key],
    value: data.resumo ? formatPessoas(data.resumo[key]) : null,
  }));
};

/**
 * Números de destaque do painel: quatro cards em linha, dois no tablet e em
 * carrossel no celular.
 *
 * @example <CisternasBigNumbers data={panel} state="ok" onRetry={retry} />
 */
export const CisternasBigNumbers = ({
  data,
  state,
  onRetry,
}: {
  data: CisternasPanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Números das cisternas"
    variant="quad"
    cellStyle="bigNumber"
    iconClassName={ICON_CLASS}
    cells={cisternasBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);
