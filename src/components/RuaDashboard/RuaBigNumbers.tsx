"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { formatRuaPessoasCompact } from "@/components/RuaDashboard/ruaFormat";
import {
  RUA_BIG_NUMBER_LABELS,
  RUA_CARD_INFO,
} from "@/components/RuaDashboard/ruaTexts";
import {
  RUA_CENTRO_POP_ICON,
  RUA_ICON,
} from "@/components/RuaDashboard/ruaTheme";
import { formatPessoas } from "@/features/panels/format";
import type { RuaPanelData, RuaResumo } from "@/features/panels/rua/ruaPanel";
import { withYear } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";

// null vira o "sem dado neste ano" do card, não erro: o Centro POP só tem
// dado a partir de 07/2023 e fica vazio em 2022.
const formatOptional = (value: number | null | undefined) =>
  value === null || value === undefined ? null : formatPessoas(value);

// Os dois números do protótipo (`RU_BN`), na ordem dele.
const RUA_BIG_NUMBERS = [
  {
    icon: RUA_ICON,
    label: RUA_BIG_NUMBER_LABELS.pessoas,
    info: RUA_CARD_INFO.pessoas,
    format: (resumo: RuaResumo | null) =>
      resumo ? formatRuaPessoasCompact(resumo.pessoas) : null,
  },
  {
    icon: RUA_CENTRO_POP_ICON,
    label: RUA_BIG_NUMBER_LABELS.centrosPop,
    info: RUA_CARD_INFO.centrosPop,
    format: (resumo: RuaResumo | null) => formatOptional(resumo?.centrosPop),
  },
] as const;

/**
 * Os dois números de destaque do recorte e ano: pessoas em situação de rua e
 * Centros POP, com a legenda "{lugar} · CadÚnico {ano}" do protótipo.
 *
 * @example ruaBigNumbers(panel).map(({ value }) => value) // ["57,84 mil", "69"]
 */
export const ruaBigNumbers = (data: RuaPanelData): ProtoStatCell[] => {
  const caption = withYear(
    describeSelectedTerritory(data),
    data.filters.ano,
    " · CadÚnico ",
  );

  return RUA_BIG_NUMBERS.map(({ format, ...cell }) => ({
    ...cell,
    caption,
    value: format(data.resumo),
  }));
};

/**
 * Números de destaque do painel (`.ru-bns` do protótipo): dois cards lado a
 * lado, em carrossel no celular (a variante `pair` do PIB).
 *
 * @example <RuaBigNumbers data={panel} state="ok" onRetry={retry} />
 */
export const RuaBigNumbers = ({
  data,
  state,
  onRetry,
}: {
  data: RuaPanelData;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Números da população em situação de rua"
    variant="pair"
    cells={ruaBigNumbers(data)}
    state={state}
    onRetry={onRetry}
  />
);
