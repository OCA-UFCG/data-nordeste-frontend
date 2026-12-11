import type { AlfabetizacaoTexts } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import type { AlfabetizacaoCardProps } from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { AlfabetizacaoPanelData } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPessoas } from "@/features/panels/format";

// Chip do ícone: o #FFF3C6 da "Caixa do ícone" do Figma (`accentChip` do tom).
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

/**
 * Os dois números da linha A do Figma: a população do painel (quilombola ou
 * indígena) de 15 anos ou mais alfabetizada e não alfabetizada, no censo
 * escolhido. Sem população no recorte, sem valor.
 *
 * @example alfabetizacaoBigNumbers(panel, "Nordeste", texts)[0].value // "541.313"
 */
export const alfabetizacaoBigNumbers = (
  data: Pick<AlfabetizacaoPanelData, "grupo" | "filters">,
  place: string,
  texts: AlfabetizacaoTexts,
): ProtoStatCell[] => {
  const { populacao, alfabetizados, naoAlfabetizados } = data.grupo;

  // "Nordeste · 2022", como nos cards. O feedback dos painéis (12/2026) pediu
  // para tirar a fonte ("Censo") dos big numbers; ela fica em "Fonte dos dados".
  const caption = `${place} · ${data.filters.ano}`;
  const value = (count: number) =>
    populacao > 0 ? formatPessoas(count) : null;

  return [
    {
      icon: "pen",
      label: "População de 15 anos ou mais alfabetizada",
      value: value(alfabetizados),
      caption,
      info: protoInfoContent(texts.info.alfabetizados),
    },
    {
      icon: "penoff",
      label: "População de 15 anos ou mais não alfabetizada",
      value: value(naoAlfabetizados),
      caption,
      info: protoInfoContent(texts.info.naoAlfabetizados),
    },
  ];
};

/**
 * Linha A do Figma: dois cards lado a lado (carrossel no celular, como no PIB).
 *
 * @example <AlfabetizacaoBigNumbers data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} />
 */
export const AlfabetizacaoBigNumbers = ({
  data,
  place,
  texts,
  state,
  onRetry,
}: AlfabetizacaoCardProps) => (
  <ProtoStatCards
    label={texts.title}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={alfabetizacaoBigNumbers(data, place, texts)}
    state={state}
    onRetry={onRetry}
  />
);
