import type { ReactNode } from "react";
import {
  INOVA_CULTURA_SAIBA_MAIS_PARAGRAPHS,
  INOVA_CULTURA_SAIBA_MAIS_SUMMARY,
  INOVA_CULTURA_SAIBA_MAIS_TITLE,
  INOVA_CULTURA_LEAD,
} from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  INOVA_CULTURA_ICON,
  INOVA_CULTURA_MACROTHEME,
  INOVA_CULTURA_TITLE,
  INOVA_CULTURA_TONE,
} from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import { getMacroThemeHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import type { PanelContent } from "@/features/panels/panelContent";

/**
 * Capa, painel, "Saiba mais" e relacionados do Inova Cultura. A página e o
 * `loading.tsx` usam a mesma moldura; sem o Contentful (`content` null) valem
 * o texto de abertura e o macrotema padrão, e somem só os relacionados.
 * IMPORTANT: a capa recebe a data bruta do Contentful e a formata sozinha; o
 * "MM/AAAA" de formatPanelUpdatedAt é só para os cards (virava "Invalid Date").
 *
 * @example <InovaCulturaPageFrame content={content}><InovaCulturaDashboard … /></InovaCulturaPageFrame>
 */
export const InovaCulturaPageFrame = ({
  content,
  children,
}: {
  content: PanelContent | null;
  children: ReactNode;
}) => (
  <>
    <ProtoCover
      tone={INOVA_CULTURA_TONE}
      icon={INOVA_CULTURA_ICON}
      title={INOVA_CULTURA_TITLE}
      lead={content?.panel.abovePanelDescription || INOVA_CULTURA_LEAD}
      macroTheme={content?.panel.macroTheme ?? INOVA_CULTURA_MACROTHEME}
      updatedAt={content?.panel.date}
    />
    {children}
    <ProtoSaibaMais
      tone={INOVA_CULTURA_TONE}
      title={INOVA_CULTURA_SAIBA_MAIS_TITLE}
      summary={INOVA_CULTURA_SAIBA_MAIS_SUMMARY}
      paragraphs={[...INOVA_CULTURA_SAIBA_MAIS_PARAGRAPHS]}
      alwaysOpen
      themeHref={getMacroThemeHref(
        content?.panel.macroTheme ?? INOVA_CULTURA_MACROTHEME,
      )}
    />
    {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
  </>
);
