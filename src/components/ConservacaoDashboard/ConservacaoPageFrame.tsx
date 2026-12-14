import type { ReactNode } from "react";
import {
  CONSERVACAO_SAIBA_MAIS_PARAGRAPHS,
  CONSERVACAO_SAIBA_MAIS_SUMMARY,
  CONSERVACAO_SAIBA_MAIS_TITLE,
} from "@/components/ConservacaoDashboard/conservacaoTexts";
import {
  CONSERVACAO_ICON,
  CONSERVACAO_TITLE,
  CONSERVACAO_TONE,
} from "@/components/ConservacaoDashboard/conservacaoTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página de Unidades de Conservação em volta das
 * abas. A página e o `loading.tsx` usam a mesma moldura.
 *
 * @example <ConservacaoPageFrame macroTheme="Meio Ambiente" lead={CONSERVACAO_LEAD}><ConservacaoVisaoTabs active="geral" /></ConservacaoPageFrame>
 */
export const ConservacaoPageFrame = ({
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
      tone={CONSERVACAO_TONE}
      icon={CONSERVACAO_ICON}
      title={CONSERVACAO_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone={CONSERVACAO_TONE}
      title={CONSERVACAO_SAIBA_MAIS_TITLE}
      summary={CONSERVACAO_SAIBA_MAIS_SUMMARY}
      paragraphs={[...CONSERVACAO_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
