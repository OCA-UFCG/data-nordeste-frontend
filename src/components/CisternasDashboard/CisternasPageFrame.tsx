import type { ReactNode } from "react";
import {
  CISTERNAS_SAIBA_MAIS_PARAGRAPHS,
  CISTERNAS_SAIBA_MAIS_SUMMARY,
  CISTERNAS_SAIBA_MAIS_TITLE,
} from "@/components/CisternasDashboard/cisternasTexts";
import {
  CISTERNAS_ICON,
  CISTERNAS_TITLE,
  CISTERNAS_TONE,
} from "@/components/CisternasDashboard/cisternasTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página de cisternas em volta do painel. A página e o
 * `loading.tsx` usam a mesma moldura, como na Saúde.
 *
 * @example <CisternasPageFrame macroTheme="Segurança Hídrica" lead={CISTERNAS_LEAD}><CisternasDashboard … /></CisternasPageFrame>
 */
export const CisternasPageFrame = ({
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
      tone={CISTERNAS_TONE}
      icon={CISTERNAS_ICON}
      title={CISTERNAS_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone={CISTERNAS_TONE}
      title={CISTERNAS_SAIBA_MAIS_TITLE}
      alwaysOpen
      summary={CISTERNAS_SAIBA_MAIS_SUMMARY}
      paragraphs={[...CISTERNAS_SAIBA_MAIS_PARAGRAPHS]}
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
