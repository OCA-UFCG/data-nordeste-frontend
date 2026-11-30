import type { AlfabetizacaoTexts } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import type { AlfabetizacaoPanelData } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";

/**
 * O que cada card da alfabetização recebe do painel: os dados, o nome do
 * território (já formatado), os textos da população (quilombola ou indígena)
 * e o estado de carregamento do card.
 *
 * @example <AlfabetizacaoEstadosCard data={panel} place="Nordeste" texts={ALFABETIZACAO_TEXTS.quilombola} state="ok" onRetry={retry} />
 */
export type AlfabetizacaoCardProps = {
  data: AlfabetizacaoPanelData;
  place: string;
  texts: AlfabetizacaoTexts;
  state: ProtoCardState;
  onRetry: () => void;
};

/**
 * Subtítulo dos cards: o território e o censo escolhido.
 *
 * @example cardSubtitle("Nordeste", 2022) // "Nordeste · 2022"
 */
export const cardSubtitle = (place: string, ano: number) => `${place} · ${ano}`;
