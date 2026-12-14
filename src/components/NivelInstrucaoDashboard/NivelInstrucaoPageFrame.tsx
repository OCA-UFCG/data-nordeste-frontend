import type { ReactNode } from "react";
import {
  NIVEL_INSTRUCAO_SAIBA_MAIS_PARAGRAPHS,
  NIVEL_INSTRUCAO_SAIBA_MAIS_SUMMARY,
  NIVEL_INSTRUCAO_SAIBA_MAIS_TITLE,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import {
  NIVEL_INSTRUCAO_ICON,
  NIVEL_INSTRUCAO_TITLE,
  NIVEL_INSTRUCAO_TONE,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa (Figma `19429:209401`) e "Saiba mais" (`19429:209447`) da página de
 * nível de instrução em volta das abas. A página e o `loading.tsx` usam a
 * mesma moldura, para nada mudar de lugar quando os dados chegam.
 *
 * @example <NivelInstrucaoPageFrame macroTheme="Educação" lead={NIVEL_INSTRUCAO_LEAD}><NivelInstrucaoVisaoTabs active="geral" /></NivelInstrucaoPageFrame>
 */
export const NivelInstrucaoPageFrame = ({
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
      tone={NIVEL_INSTRUCAO_TONE}
      icon={NIVEL_INSTRUCAO_ICON}
      title={NIVEL_INSTRUCAO_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone={NIVEL_INSTRUCAO_TONE}
      title={NIVEL_INSTRUCAO_SAIBA_MAIS_TITLE}
      alwaysOpen
      summary={NIVEL_INSTRUCAO_SAIBA_MAIS_SUMMARY}
      paragraphs={NIVEL_INSTRUCAO_SAIBA_MAIS_PARAGRAPHS}
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
