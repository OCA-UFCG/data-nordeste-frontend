import type { ReactNode } from "react";
import {
  MORTALIDADE_SAIBA_MAIS_PARAGRAPHS,
  MORTALIDADE_SAIBA_MAIS_SUMMARY,
  MORTALIDADE_SAIBA_MAIS_TITLE,
} from "@/components/MortalidadeDashboard/mortalidadeTexts";
import {
  MORTALIDADE_ICON,
  MORTALIDADE_TITLE,
} from "@/components/MortalidadeDashboard/mortalidadeTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página da mortalidade infantil em volta do painel. A
 * página e o `loading.tsx` usam a mesma moldura, como no PIB.
 *
 * @example <MortalidadePageFrame macroTheme="Saúde" lead={MORTALIDADE_LEAD}><MortalidadeDashboard … /></MortalidadePageFrame>
 */
export const MortalidadePageFrame = ({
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
      icon={MORTALIDADE_ICON}
      title={MORTALIDADE_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    {/* Revisão de conteúdo (Lucianna, 11/12): texto todo à vista, sem "Ler
        mais", como no Perfil e na Alfabetização. */}
    <ProtoSaibaMais
      tone="saude"
      title={MORTALIDADE_SAIBA_MAIS_TITLE}
      summary={MORTALIDADE_SAIBA_MAIS_SUMMARY}
      paragraphs={[...MORTALIDADE_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
