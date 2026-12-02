"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { MORTALIDADE_ICON } from "@/components/MortalidadeDashboard/mortalidadeTheme";
import {
  formatContagemCompacta,
  formatTaxaMortalidade,
} from "@/features/panels/mortalidade/mortalidadeFormat";
import type {
  MortalidadePanelData,
  MortalidadeResumo,
} from "@/features/panels/mortalidade/mortalidadePanel";
import { describeTerritorialSelection } from "@/features/panels/territorialOptions";

// Texto do ⓘ de cada número (o Figma tem o botão em todos), do texto-base dos
// ⓘ dos painéis 2.0.
const BIG_NUMBER_INFO = {
  nascidos:
    "Crianças que, após a separação do corpo da mãe, respiram ou apresentam sinal de vida, independentemente da duração da gravidez.",
  obitos:
    "Quantidade de óbitos de crianças nascidas vivas, do nascimento até 1 ano de idade incompleto (364 dias).",
  taxa: "Número de nascidos vivos que morrem antes de completar 1 ano de vida, para cada 1.000 nascidos vivos. Indica a qualidade da saúde pública, principalmente do pré-natal, do parto e dos cuidados no primeiro ano de vida.",
} as const;

const formatResumoValue = (
  resumo: MortalidadeResumo | null,
  key: keyof MortalidadeResumo,
) => {
  const value = resumo?.[key];
  if (value === null || value === undefined) return null;

  return key === "taxa"
    ? formatTaxaMortalidade(value)
    : formatContagemCompacta(value);
};

/**
 * Os três números do Figma, na ordem dele: nascidos vivos, óbitos infantis e
 * a taxa. Sem nascido vivo no recorte, os valores ficam vazios.
 *
 * @example mortalidadeBigNumbers(panel)[2].value // "13,11"
 */
export const mortalidadeBigNumbers = (
  data: MortalidadePanelData,
): ProtoStatCell[] => {
  const caption = describeTerritorialSelection(data, true);
  const cell = (key: keyof MortalidadeResumo, label: string) => ({
    icon: MORTALIDADE_ICON,
    label,
    caption,
    info: BIG_NUMBER_INFO[key],
    value: formatResumoValue(data.resumo, key),
  });

  return [
    cell("nascidos", "Nascidos vivos"),
    cell("obitos", "Óbitos infantis"),
    {
      ...cell("taxa", "Taxa de mortalidade infantil"),
      caption: `Óbitos por 1.000 nascidos vivos · ${data.filters.ano}`,
    },
  ];
};

/**
 * Números de destaque do painel (`.mi-bns` do protótipo): três cards lado a
 * lado e em carrossel no celular.
 *
 * @example <MortalidadeBigNumbers data={panel} state="ok" onRetry={retry} />
 */
export const MortalidadeBigNumbers = ({
  data,
  state,
  onRetry,
}: {
  data: MortalidadePanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Números da mortalidade infantil"
    variant="trio"
    cells={mortalidadeBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);
