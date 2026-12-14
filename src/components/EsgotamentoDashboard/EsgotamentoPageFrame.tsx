import type { ReactNode } from "react";
import {
  ESGOTAMENTO_SAIBA_MAIS_PARAGRAPHS,
  ESGOTAMENTO_SAIBA_MAIS_SUMMARY,
  ESGOTAMENTO_SAIBA_MAIS_TITLE,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import {
  ESGOTAMENTO_ICON,
  ESGOTAMENTO_TITLE,
} from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página do esgotamento sanitário em volta do painel.
 * A página e o `loading.tsx` usam a mesma moldura, como no PIB.
 *
 * @example <EsgotamentoPageFrame macroTheme="Infraestrutura e Saneamento" lead={ESGOTAMENTO_LEAD}><EsgotamentoDashboard … /></EsgotamentoPageFrame>
 */
export const EsgotamentoPageFrame = ({
  macroTheme,
  lead,
  updatedAt,
  children,
}: {
  macroTheme: string;
  lead: string;
  updatedAt?: string;
  children: ReactNode;
}) => (
  <>
    <ProtoCover
      tone="infra"
      icon={ESGOTAMENTO_ICON}
      title={ESGOTAMENTO_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone="infra"
      title={ESGOTAMENTO_SAIBA_MAIS_TITLE}
      alwaysOpen
      summary={ESGOTAMENTO_SAIBA_MAIS_SUMMARY}
      paragraphs={[...ESGOTAMENTO_SAIBA_MAIS_PARAGRAPHS]}
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
