import type { ReactNode } from "react";
import {
  SAUDE_SAIBA_MAIS_PARAGRAPHS,
  SAUDE_SAIBA_MAIS_SUMMARY,
  SAUDE_SAIBA_MAIS_TITLE,
} from "@/components/SaudeDashboard/saudeTexts";
import {
  SAUDE_ICON,
  SAUDE_TITLE,
} from "@/components/SaudeDashboard/saudeTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página dos estabelecimentos de saúde em volta do
 * painel. A página e o `loading.tsx` usam a mesma moldura, como no PIB.
 *
 * @example <SaudePageFrame macroTheme="Saúde" lead={SAUDE_LEAD}><SaudeDashboard … /></SaudePageFrame>
 */
export const SaudePageFrame = ({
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
      tone="saude"
      icon={SAUDE_ICON}
      title={SAUDE_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone="saude"
      title={SAUDE_SAIBA_MAIS_TITLE}
      summary={SAUDE_SAIBA_MAIS_SUMMARY}
      paragraphs={[...SAUDE_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
