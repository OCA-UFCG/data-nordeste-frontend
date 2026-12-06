"use client";

import {
  BALANCA_CARD_TITLES,
  BALANCA_INFO,
  BALANCA_TITLE,
} from "@/components/BalancaDashboard/balancaTexts";
import { BALANCA_ICON } from "@/components/BalancaDashboard/balancaTheme";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { formatSaldoDolares } from "@/features/panels/balanca/balancaFormat";
import {
  type BalancaValores,
  correnteComercial,
  saldoComercial,
} from "@/features/panels/balanca/balancaPanel";

// Chip do ícone no tom do painel, como na exportação.
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

/**
 * Os dois números do protótipo: saldo e corrente comercial do mês. Sem
 * comércio exterior no recorte, os valores ficam vazios ("—").
 *
 * @example balancaBigNumbers({ exportacao: 3.01e9, importacao: 2.87e9 }, "Nordeste · agosto de 2026")[1].value // "$5,88 Bi"
 */
export const balancaBigNumbers = (
  totais: BalancaValores,
  caption: string,
): ProtoStatCell[] => {
  const vazio = correnteComercial(totais) === 0;

  return [
    {
      icon: BALANCA_ICON,
      label: BALANCA_CARD_TITLES.saldo,
      value: vazio ? null : formatSaldoDolares(saldoComercial(totais)),
      caption,
      info: BALANCA_INFO.saldo,
    },
    {
      icon: BALANCA_ICON,
      label: BALANCA_CARD_TITLES.corrente,
      value: vazio ? null : formatSaldoDolares(correnteComercial(totais)),
      caption,
      info: BALANCA_INFO.corrente,
    },
  ];
};

/**
 * Linha dos números: dois cards lado a lado (carrossel no celular).
 *
 * @example <BalancaBigNumbers totais={panel.totais} caption="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const BalancaBigNumbers = ({
  totais,
  caption,
  state,
  onRetry,
}: {
  totais: BalancaValores;
  caption: string;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label={BALANCA_TITLE}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={balancaBigNumbers(totais, caption)}
    state={state}
    onRetry={onRetry}
  />
);
