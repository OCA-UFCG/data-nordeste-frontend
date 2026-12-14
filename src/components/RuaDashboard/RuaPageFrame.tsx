import type { ReactNode } from "react";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import {
  RUA_SAIBA_MAIS_PARAGRAPHS,
  RUA_SAIBA_MAIS_SUMMARY,
  RUA_SAIBA_MAIS_TITLE,
} from "@/components/RuaDashboard/ruaTexts";
import {
  RUA_HEADING,
  RUA_ICON,
  RUA_TITLE,
} from "@/components/RuaDashboard/ruaTheme";

/**
 * Capa e "Saiba mais" da página da população em situação de rua em volta do
 * painel. A página e o `loading.tsx` usam a mesma moldura, como no Saúde. O h1
 * é o do protótipo ("… no CadÚnico"); a trilha usa o nome curto.
 *
 * @example <RuaPageFrame macroTheme="Demografia" lead={RUA_LEAD}><RuaDashboard … /></RuaPageFrame>
 */
export const RuaPageFrame = ({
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
      icon={RUA_ICON}
      title={RUA_TITLE}
      heading={RUA_HEADING}
      lead={lead}
      macroTheme={macroTheme}
      updatedAt={updatedAt}
    />
    {children}
    <ProtoSaibaMais
      tone="perfil"
      title={RUA_SAIBA_MAIS_TITLE}
      summary={RUA_SAIBA_MAIS_SUMMARY}
      paragraphs={[...RUA_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(macroTheme)}
    />
  </>
);
