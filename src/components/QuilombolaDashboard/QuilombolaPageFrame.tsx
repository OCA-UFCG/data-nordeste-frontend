import type { ReactNode } from "react";
import {
  QUILOMBOLA_SAIBA_MAIS_PARAGRAPHS,
  QUILOMBOLA_SAIBA_MAIS_SUMMARY,
  QUILOMBOLA_SAIBA_MAIS_TITLE,
} from "@/components/QuilombolaDashboard/quilombolaTexts";
import {
  QUILOMBOLA_ICON,
  QUILOMBOLA_TITLE,
} from "@/components/QuilombolaDashboard/quilombolaTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

/**
 * Capa e "Saiba mais" (sempre aberto, sem "Ler mais": feedback dos painéis,
 * 10/12/2026) da página da população quilombola em volta do
 * painel. A página e o `loading.tsx` usam a mesma moldura, como no PIB.
 *
 * @example <QuilombolaPageFrame macroTheme="Demografia" lead={QUILOMBOLA_LEAD}><QuilombolaDashboard … /></QuilombolaPageFrame>
 */
export const QuilombolaPageFrame = ({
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
      tone="perfil"
      icon={QUILOMBOLA_ICON}
      title={QUILOMBOLA_TITLE}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone="perfil"
      title={QUILOMBOLA_SAIBA_MAIS_TITLE}
      summary={QUILOMBOLA_SAIBA_MAIS_SUMMARY}
      paragraphs={[...QUILOMBOLA_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
