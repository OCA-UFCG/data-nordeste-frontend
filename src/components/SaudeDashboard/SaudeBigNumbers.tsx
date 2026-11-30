"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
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
  { key: "total", label: "Nº de estabelecimentos de saúde", icon: "clinic" },
  { key: "hospitais", label: "Nº de hospitais", icon: "shieldCross" },
  { key: "ubs", label: "Nº de Unidades Básicas de Saúde", icon: "pulse" },
  { key: "postos", label: "Nº de postos de saúde", icon: "medKit" },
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
