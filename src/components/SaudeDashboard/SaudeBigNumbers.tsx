"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { SAUDE_BIG_NUMBER_INFO } from "@/components/SaudeDashboard/saudeTexts";
import { formatPessoas } from "@/features/panels/format";
import type {
  SaudePanelData,
  SaudeResumo,
} from "@/features/panels/saude/saudePanel";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

// Os quatro números do protótipo (`SA_BN`), na ordem dele.
const SAUDE_BIG_NUMBERS: readonly {
  key: keyof SaudeResumo;
  label: string;
  icon: ProtoStatCell["icon"];
}[] = [
  { key: "total", label: "Estabelecimentos de saúde", icon: "clinic" },
  { key: "hospitais", label: "Hospitais", icon: "shieldCross" },
  { key: "ubs", label: "Unidades Básicas de Saúde", icon: "pulse" },
  { key: "postos", label: "Postos de saúde", icon: "medKit" },
];

/**
 * Os quatro números de destaque do recorte e ano: estabelecimentos, hospitais,
 * UBS e postos de saúde. Sem estabelecimento no recorte, os valores ficam
 * vazios.
 *
 * @example saudeBigNumbers(panel)[1].value // "2.332"
 */
export const saudeBigNumbers = (data: SaudePanelData): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(data, true);

  return SAUDE_BIG_NUMBERS.map(({ key, label, icon }) => ({
    icon,
    label,
    caption,
    info: SAUDE_BIG_NUMBER_INFO[key],
    value: data.resumo ? formatPessoas(data.resumo[key]) : null,
  }));
};

/**
 * Números de destaque do painel (`.sa-bns` do protótipo): quatro cards, dois
 * no tablet e em carrossel no celular.
 *
 * @example <SaudeBigNumbers data={panel} state="ok" onRetry={retry} />
 */
export const SaudeBigNumbers = ({
  data,
  state,
  onRetry,
}: {
  data: SaudePanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Números dos estabelecimentos de saúde"
    variant="quad"
    cells={saudeBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);
