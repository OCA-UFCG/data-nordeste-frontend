import type { LixoCardProps } from "@/components/LixoDashboard/lixoCardProps";
import {
  LIXO_CARD_TITLES,
  LIXO_INFO,
  LIXO_TITLE,
} from "@/components/LixoDashboard/lixoTexts";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { formatPercent } from "@/features/panels/format";
import {
  percentualDomicilios,
  type LixoPanelData,
} from "@/features/panels/lixo/lixoPanel";
import { withYear } from "@/features/panels/territorialFilters";

// Chip do ícone: o #E5EEFF da "Caixa do ícone" do Figma (`accentChip` do tom).
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

const percentual = (parte: number, total: number) => {
  const value = percentualDomicilios(parte, total);

  return value === null ? null : formatPercent(value);
};

/**
 * Os dois números da linha A do Figma: o percentual de domicílios com lixo
 * coletado no domicílio e o de lixo jogado em terreno baldio, encosta ou área
 * pública. Sem domicílios no recorte, sem valor.
 *
 * @example lixoBigNumbers(panel, "Nordeste")[0].value // "74,6%"
 */
export const lixoBigNumbers = (
  { totais, filters }: Pick<LixoPanelData, "totais" | "filters">,
  place: string,
): ProtoStatCell[] => {
  const caption = withYear(place, filters.ano);

  return [
    {
      icon: "wrench",
      label: LIXO_CARD_TITLES.coletado,
      value: percentual(totais.destinos.coletado, totais.total),
      caption,
      info: LIXO_INFO.coletado,
    },
    {
      icon: "wrench",
      label: LIXO_CARD_TITLES.jogado,
      value: percentual(totais.destinos.jogado, totais.total),
      caption,
      info: LIXO_INFO.jogado,
    },
  ];
};

/**
 * Linha A do Figma: dois cards lado a lado (carrossel no celular, como no PIB).
 *
 * @example <LixoBigNumbers data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const LixoBigNumbers = ({
  data,
  place,
  state,
  onRetry,
}: LixoCardProps) => (
  <ProtoStatCards
    label={LIXO_TITLE}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={lixoBigNumbers(data, place)}
    state={state}
    onRetry={onRetry}
  />
);
