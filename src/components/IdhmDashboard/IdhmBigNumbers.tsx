"use client";

import { IDHM_BIG_NUMBER_INFO } from "@/components/IdhmDashboard/idhmInfo";
import { IDHM_CARD_TITLES } from "@/components/IdhmDashboard/idhmTexts";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import {
  formatGini,
  formatIdhm,
  formatRendaPerCapita,
} from "@/features/panels/idhm/idhmFormat";
import type {
  IdhmIndicadores,
  IdhmPanelData,
} from "@/features/panels/idhm/idhmPanel";

// Os seis números do protótipo (`ID_BN`), na ordem dele. Feedback dos painéis
// (12/2026, aba IDHM, ajustes gerais 1), para ficar como o IDH: sem o "/1,00",
// sem "Censo" e com o nome do município só no IDHM.
const IDHM_BIG_NUMBERS: readonly {
  key: keyof IdhmIndicadores;
  label: string;
  icon: ProtoStatCell["icon"];
  format: (value: number) => string;
}[] = [
  {
    key: "idhm",
    label: "IDHM",
    icon: "bars",
    format: formatIdhm,
  },
  {
    key: "educacao",
    label: "IDHM Educação",
    icon: "graduation",
    format: formatIdhm,
  },
  {
    key: "longevidade",
    label: "IDHM Longevidade",
    icon: "heartPulse",
    format: formatIdhm,
  },
  {
    key: "renda",
    label: "IDHM Renda",
    icon: "wallet",
    format: formatIdhm,
  },
  {
    key: "gini",
    label: "Índice de Gini",
    icon: "lorenz",
    format: formatGini,
  },
  {
    key: "rendaPerCapita",
    label: "Renda per capita",
    icon: "usd",
    format: formatRendaPerCapita,
  },
];

/**
 * Os seis números do município no Censo do filtro. Sem dado, o valor fica
 * vazio ("sem dado neste ano").
 *
 * @example idhmBigNumbers(panel, "Recife (PE)")[0].value // "0,77"
 */
export const idhmBigNumbers = (
  data: IdhmPanelData,
  place: string,
): ProtoStatCell[] => {
  return IDHM_BIG_NUMBERS.map(({ key, label, icon, format }) => {
    const value = data.indicadores?.[key] ?? null;

    return {
      icon,
      label,
      caption: key === "idhm" ? place : undefined,
      info: IDHM_BIG_NUMBER_INFO[key],
      value: value === null ? null : format(value),
    };
  });
};

/**
 * Números de destaque do painel (`.id-bns` do protótipo): seis cards em três
 * colunas, em carrossel no celular.
 *
 * @example <IdhmBigNumbers data={panel} place="Recife (PE)" state="ok" onRetry={retry} />
 */
export const IdhmBigNumbers = ({
  data,
  place,
  state,
  onRetry,
}: {
  data: IdhmPanelData;
  place: string;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label={IDHM_CARD_TITLES.bigNumbers}
    variant="trio"
    cells={idhmBigNumbers(data, place)}
    state={state}
    onRetry={onRetry}
  />
);
