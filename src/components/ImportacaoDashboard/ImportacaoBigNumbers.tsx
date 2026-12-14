"use client";

import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import { IMPORTACAO_INFO } from "@/components/ImportacaoDashboard/importacaoInfo";
import {
  IMPORTACAO_CARD_TITLES,
  IMPORTACAO_TITLE,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import {
  formatDolares,
  formatQuilos,
} from "@/features/panels/exportacao/exportacaoFormat";
import type { ExportacaoTotais } from "@/features/panels/exportacao/exportacaoPanel";

// Chip do ícone no tom do painel, como na exportação.
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

// Títulos e "i" de cada aba: a Geral diz "considerando o domicílio fiscal da
// empresa"; a Por produto fala do filtro de Seção.
const ROTULOS = {
  geral: {
    fob: [IMPORTACAO_CARD_TITLES.fobGeral, IMPORTACAO_INFO.fobGeral],
    kg: [IMPORTACAO_CARD_TITLES.kgGeral, IMPORTACAO_INFO.kgGeral],
  },
  produto: {
    fob: [IMPORTACAO_CARD_TITLES.fob, IMPORTACAO_INFO.fob],
    kg: [IMPORTACAO_CARD_TITLES.kg, IMPORTACAO_INFO.kg],
  },
} as const;

/**
 * Os dois números da aba: valor FOB e peso líquido do mês. Sem importação no
 * recorte, os valores ficam vazios ("—").
 *
 * @example importacaoBigNumbers({ fob: 3.74e9, kg: 3.35e9 }, "Nordeste · agosto de 2026", "geral")[0].value // "$3,74 Bi"
 */
export const importacaoBigNumbers = (
  totais: ExportacaoTotais,
  caption: string,
  aba: keyof typeof ROTULOS,
): ProtoStatCell[] => {
  const vazio = totais.fob === 0 && totais.kg === 0;
  const { fob, kg } = ROTULOS[aba];

  return [
    {
      icon: EXPORTACAO_ICON,
      label: fob[0],
      value: vazio ? null : formatDolares(totais.fob),
      caption,
      info: fob[1],
    },
    {
      icon: EXPORTACAO_ICON,
      label: kg[0],
      value: vazio ? null : formatQuilos(totais.kg),
      caption,
      info: kg[1],
    },
  ];
};

/**
 * Linha dos números das abas Geral e Por produto: dois cards lado a lado
 * (carrossel no celular).
 *
 * @example <ImportacaoBigNumbers totais={panel.geral.totais} caption="Nordeste · agosto de 2026" aba="geral" state="ok" onRetry={retry} />
 */
export const ImportacaoBigNumbers = ({
  totais,
  caption,
  aba,
  state,
  onRetry,
}: {
  totais: ExportacaoTotais;
  caption: string;
  aba: keyof typeof ROTULOS;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label={IMPORTACAO_TITLE}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={importacaoBigNumbers(totais, caption, aba)}
    state={state}
    onRetry={onRetry}
  />
);
