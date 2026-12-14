import type { ReactNode } from "react";
import {
  ANALFABETISMO_SAIBA_MAIS_PARAGRAPHS,
  ANALFABETISMO_SAIBA_MAIS_SUMMARY,
  ANALFABETISMO_SAIBA_MAIS_TITLE,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import {
  ANALFABETISMO_ICON,
  ANALFABETISMO_TITLE,
} from "@/components/AnalfabetismoDashboard/analfabetismoTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página do analfabetismo em volta do painel. A página
 * e o `loading.tsx` usam a mesma moldura, como no PIB, para nada mudar quando
 * os dados chegam.
 *
 * @example <AnalfabetismoPageFrame macroTheme="Educação" lead={ANALFABETISMO_LEAD}><AnalfabetismoDashboard … /></AnalfabetismoPageFrame>
 */
export const AnalfabetismoPageFrame = ({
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
      tone="educacao"
      icon={ANALFABETISMO_ICON}
      title={ANALFABETISMO_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone="educacao"
      title={ANALFABETISMO_SAIBA_MAIS_TITLE}
      summary={ANALFABETISMO_SAIBA_MAIS_SUMMARY}
      paragraphs={[...ANALFABETISMO_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
