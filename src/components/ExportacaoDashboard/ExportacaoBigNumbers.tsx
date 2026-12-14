"use client";

import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_TITLE,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  EXPORTACAO_ICON,
  EXPORTACAO_PESO_ICON,
} from "@/components/ExportacaoDashboard/exportacaoTheme";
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

// Chip do ícone no tom do painel, como no PIB e no destino do lixo.
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

/**
 * Os dois números da linha A do Figma: valor FOB e peso líquido do mês. Sem
 * exportação no recorte, os valores ficam vazios ("—").
 *
 * @example exportacaoBigNumbers({ fob: 2.83e9, kg: 3.85e9 }, "Nordeste · outubro de 2026", true)[0].value // "$2,83 Bi"
 */
export const exportacaoBigNumbers = (
  totais: ExportacaoTotais,
  caption: string,
  domicilioFiscal: boolean,
): ProtoStatCell[] => {
  const vazio = totais.fob === 0 && totais.kg === 0;

  return [
    {
      icon: EXPORTACAO_ICON,
      label: domicilioFiscal
        ? EXPORTACAO_CARD_TITLES.fobGeral
        : EXPORTACAO_CARD_TITLES.fob,
      value: vazio ? null : formatDolares(totais.fob),
      caption,
      info: domicilioFiscal
        ? protoInfoContent(EXPORTACAO_INFO.fobGeral)
        : EXPORTACAO_INFO.fob,
    },
    {
      icon: EXPORTACAO_PESO_ICON,
      label: EXPORTACAO_CARD_TITLES.kg,
      value: vazio ? null : formatQuilos(totais.kg),
      caption,
      info: domicilioFiscal
        ? protoInfoContent(EXPORTACAO_INFO.kgGeral)
        : EXPORTACAO_INFO.kg,
    },
  ];
};

/**
 * Linha A das abas Geral e Produto: dois cards lado a lado (carrossel no
 * celular). A Geral diz "considerando o domicílio fiscal da empresa", como o
 * Power BI.
 *
 * @example <ExportacaoBigNumbers totais={panel.geral.totais} caption="Nordeste · agosto de 2026" domicilioFiscal state="ok" onRetry={retry} />
 */
export const ExportacaoBigNumbers = ({
  totais,
  caption,
  domicilioFiscal = false,
  state,
  onRetry,
}: {
  totais: ExportacaoTotais;
  caption: string;
  domicilioFiscal?: boolean;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label={EXPORTACAO_TITLE}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={exportacaoBigNumbers(totais, caption, domicilioFiscal)}
    state={state}
    onRetry={onRetry}
  />
);
