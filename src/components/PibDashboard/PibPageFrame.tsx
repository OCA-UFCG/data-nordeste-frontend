import type { ReactNode } from "react";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import {
  PIB_SAIBA_MAIS_PARAGRAPHS,
  PIB_SAIBA_MAIS_SUMMARY,
  PIB_SAIBA_MAIS_TITLE,
} from "@/components/PibDashboard/pibTexts";
import { PIB_ICON, PIB_TITLE } from "@/components/PibDashboard/pibTheme";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" da página do PIB em volta do painel. A página e o
 * `loading.tsx` usam a mesma moldura, para nada mudar quando os dados chegam.
 *
 * @example <PibPageFrame macroTheme="Economia e Renda" lead={PIB_LEAD} updatedAt="2025-05-14"><PibDashboard … /></PibPageFrame>
 */
export const PibPageFrame = ({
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
      tone="pib"
      icon={PIB_ICON}
      title={PIB_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    {/* Revisão de conteúdo (Lucianna, 14/12): texto inteiro, sem "Ler mais",
        como nos demais painéis. Substitui o pedido de 11/12 de voltar o botão. */}
    <ProtoSaibaMais
      tone="pib"
      title={PIB_SAIBA_MAIS_TITLE}
      summary={PIB_SAIBA_MAIS_SUMMARY}
      paragraphs={[...PIB_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
