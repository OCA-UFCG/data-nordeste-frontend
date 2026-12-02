"use client";

import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_TITLES,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { AnalfabetismoPanelData } from "@/features/panels/analfabetismo/analfabetismoPanel";
import { formatPessoas } from "@/features/panels/format";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

/**
 * O número de destaque do analfabetismo: as pessoas de 15 anos ou mais que
 * não sabem ler nem escrever no recorte e ano. Sem ninguém no recorte, vazio.
 *
 * @example analfabetismoBigNumber(panel).value // "6.123.753"
 */
export const analfabetismoBigNumber = (
  data: AnalfabetismoPanelData,
): ProtoStatCell => ({
  icon: "pages",
  label: ANALFABETISMO_CARD_TITLES.bigNumber,
  info: ANALFABETISMO_CARD_INFO.bigNumber,
  caption: describeTerritorialSelection(data, true),
  value: data.resumo ? formatPessoas(data.resumo.naoAlfabetizadas) : null,
});

/**
 * Número de destaque do painel (`alBn(AN_BN)` do protótipo), em card único.
 *
 * @example <AnalfabetismoBigNumber data={panel} state="ok" onRetry={retry} />
 */
export const AnalfabetismoBigNumber = ({
  data,
  state,
  onRetry,
}: {
  data: AnalfabetismoPanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Número do analfabetismo"
    variant="hero"
    cells={[analfabetismoBigNumber(data)]}
    state={state}
    onRetry={onRetry}
  />
);
