import type { ReactNode } from "react";
import {
  IDHM_SAIBA_MAIS_PARAGRAPHS,
  IDHM_SAIBA_MAIS_SUMMARY,
  IDHM_SAIBA_MAIS_TITLE,
} from "@/components/IdhmDashboard/idhmTexts";
import {
  IDHM_HEADING,
  IDHM_ICON,
  IDHM_TITLE,
} from "@/components/IdhmDashboard/idhmTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página do IDHM em volta do painel. A página e o
 * `loading.tsx` usam a mesma moldura, como no PIB.
 *
 * @example <IdhmPageFrame macroTheme="Desenvolvimento Social" lead={IDHM_LEAD}><IdhmDashboard … /></IdhmPageFrame>
 */
export const IdhmPageFrame = ({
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
      tone="idh"
      icon={IDHM_ICON}
      title={IDHM_TITLE}
      heading={IDHM_HEADING}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone="idh"
      title={IDHM_SAIBA_MAIS_TITLE}
      summary={IDHM_SAIBA_MAIS_SUMMARY}
      paragraphs={[...IDHM_SAIBA_MAIS_PARAGRAPHS]}
      themeHref={getMacroThemeHref(macroTheme)}
      alwaysOpen
    />
  </>
);
