import type { ImunizacaoCardProps } from "@/components/ImunizacaoDashboard/imunizacaoCardProps";
import {
  IMUNIZACAO_CARD_TITLES,
  IMUNIZACAO_INFO,
  IMUNIZACAO_TITLE,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { ImunizacaoPanelData } from "@/features/panels/imunizacao/imunizacaoPanel";
import { formatNumber } from "@/features/panels/format";

// Chip do ícone: o #FFE1E3 da "Caixa do ícone" do Figma (`accentChip` do tom).
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

/**
 * Os dois números da linha A do Figma: doses aplicadas e público-alvo, somando
 * todas as vacinas do recorte. Sem público-alvo no recorte, sem valor.
 *
 * @example imunizacaoBigNumbers(panel, "Nordeste · 2025")[0].value // "18.612.345"
 */
export const imunizacaoBigNumbers = (
  { totais }: Pick<ImunizacaoPanelData, "totais">,
  place: string,
): ProtoStatCell[] => {
  const value = (count: number) =>
    totais.publico > 0 ? formatNumber(count) : null;

  return [
    {
      icon: "hospital",
      label: IMUNIZACAO_CARD_TITLES.doses,
      value: value(totais.doses),
      caption: place,
      info: IMUNIZACAO_INFO.doses,
    },
    {
      icon: "hospital",
      label: IMUNIZACAO_CARD_TITLES.populacao,
      value: value(totais.publico),
      caption: place,
      info: IMUNIZACAO_INFO.populacao,
    },
  ];
};

/**
 * Linha A do Figma: dois cards lado a lado (carrossel no celular, como no PIB).
 *
 * @example <ImunizacaoBigNumbers data={panel} place="Nordeste · 2025" state="ok" onRetry={retry} />
 */
export const ImunizacaoBigNumbers = ({
  data,
  place,
  state,
  onRetry,
}: ImunizacaoCardProps) => (
  <ProtoStatCards
    label={IMUNIZACAO_TITLE}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={imunizacaoBigNumbers(data, place)}
    state={state}
    onRetry={onRetry}
  />
);
