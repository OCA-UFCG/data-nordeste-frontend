"use client";

import {
  CAGED_CARD_TITLES,
  CAGED_INFO,
  CAGED_TITLE,
} from "@/components/CagedDashboard/cagedTexts";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { CagedNumeros } from "@/features/panels/caged/cagedIndicadores";
import { formatNumber, formatPercent } from "@/features/panels/format";

// Chip do ícone no tom do painel, como na Exportação.
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

type CagedNumeroKey = keyof CagedNumeros;

// Os cinco números do protótipo (`CG_BN`), na ordem dele, com o ícone de cada.
const CELLS: readonly { key: CagedNumeroKey; icon: ProtoIconName }[] = [
  { key: "admissoes", icon: "cagedAdmissoes" },
  { key: "desligamentos", icon: "cagedDesligamentos" },
  { key: "saldo", icon: "cagedSaldo" },
  { key: "participacao", icon: "cagedParticipacao" },
  { key: "variacao", icon: "cagedVariacao" },
];

// Contagens com milhar ("352.116"); percentuais com duas casas ("28,01%").
// null (conta que não se aplica) vira "—" no card.
const formatNumero = (
  key: CagedNumeroKey,
  value: number | null,
): string | null => {
  if (value === null) return null;

  return key === "participacao" || key === "variacao"
    ? formatPercent(value, 2)
    : formatNumber(value);
};

/**
 * Os cinco números da Visão Geral. Sem números (recorte sem movimentação),
 * os valores ficam vazios ("—").
 *
 * @example cagedBigNumbers(numeros, "Nordeste · agosto de 2026")[3].value // "28,01%"
 */
export const cagedBigNumbers = (
  numeros: CagedNumeros | null,
  caption: string,
): ProtoStatCell[] =>
  CELLS.map(({ key, icon }) => ({
    icon,
    label: CAGED_CARD_TITLES[key],
    value: formatNumero(key, numeros?.[key] ?? null),
    caption,
    info: CAGED_INFO[key],
  }));

/**
 * Linha dos cinco números (carrossel no celular), com o subtítulo do mês.
 *
 * @example <CagedBigNumbers numeros={numeros} caption="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const CagedBigNumbers = ({
  numeros,
  caption,
  state,
  onRetry,
}: {
  numeros: CagedNumeros | null;
  caption: string;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label={CAGED_TITLE}
    variant="row"
    iconClassName={ICON_CLASS}
    cells={cagedBigNumbers(numeros, caption)}
    state={state}
    onRetry={onRetry}
  />
);
