import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import {
  QUILOMBOLA_CARD_INFO,
  QUILOMBOLA_CARD_TITLES,
} from "@/components/QuilombolaDashboard/quilombolaTexts";
import { formatPessoas } from "@/features/panels/format";
import type { QuilombolaPanelData } from "@/features/panels/quilombola/quilombolaPanel";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

// Chip do ícone no tom do perfil, o mesmo do PerfilBigNumber.
const ICON_CLASS = "bg-[#fbdde8] text-[#a8264f]";

/**
 * O número de destaque: pessoas quilombolas no recorte ("Nordeste · 2022").
 * Sem pessoa quilombola no recorte, o valor fica vazio.
 *
 * @example quilombolaBigNumbers(panel)[0].value // "906.337"
 */
export const quilombolaBigNumbers = (
  data: QuilombolaPanelData,
): ProtoStatCell[] => [
  {
    icon: "users",
    label: QUILOMBOLA_CARD_TITLES.bigNumber,
    value: data.resumo ? formatPessoas(data.resumo.populacao) : null,
    caption: describeTerritorialSelection(data, true),
    info: QUILOMBOLA_CARD_INFO.bigNumber,
  },
];

/**
 * Número de destaque do painel (`.bn` do protótipo): um card só.
 *
 * @example <QuilombolaBigNumber data={panel} state="ok" onRetry={retry} />
 */
export const QuilombolaBigNumber = ({
  data,
  state,
  onRetry,
}: {
  data: QuilombolaPanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label={QUILOMBOLA_CARD_TITLES.bigNumber}
    variant="hero"
    iconClassName={ICON_CLASS}
    cells={quilombolaBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);
