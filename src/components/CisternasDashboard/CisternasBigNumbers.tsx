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
import { CISTERNAS_ICON } from "@/components/CisternasDashboard/cisternasTheme";
import { formatPessoas } from "@/features/panels/format";
import type {
  CisternasPanelData,
  CisternasResumo,
} from "@/features/panels/cisternas/cisternasPanel";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

// Chip do ícone no tom hídrico: o fundo é o accent do tom; a gota segue o azul
// do Figma, que não tem token no tom.
const ICON_CLASS = "bg-(--proto-accent-soft) text-[#35b2db]";

// Os quatro números do painel, na ordem do Figma: o total e as três finalidades.
const CISTERNAS_BIG_NUMBER_KEYS: readonly (keyof CisternasResumo)[] = [
  "total",
  "abastecimento",
  "producao",
  "escolares",
];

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
    icon: CISTERNAS_ICON,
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
