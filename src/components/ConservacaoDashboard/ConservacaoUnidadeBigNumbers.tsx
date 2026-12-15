"use client";

import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { CONSERVACAO_ICON } from "@/components/ConservacaoDashboard/conservacaoTheme";
import type { ConservacaoUnidadeCardProps } from "@/components/ConservacaoDashboard/conservacaoUnidadeCardProps";
import {
  UC_BIG_NUMBER_INFO,
  UC_BIG_NUMBER_TITLES,
  type UcBigNumberKey,
} from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import {
  formatUcArea,
  formatUcBiomas,
} from "@/features/panels/conservacao/conservacaoUnidadeFormat";
import { ucLegenda } from "@/features/panels/conservacao/conservacaoUnidadeNome";
import {
  UC_CNUC_EDICAO,
  type UcUnidade,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

/**
 * Os seis big numbers da UC, na ordem do Figma. Os quatro em texto quebram
 * linha ("Reserva de Desenvolvimento Sustentável" não cabe numa só).
 *
 * @example ucBigNumberCells(aldeia)[0].value // "31,7 mil"
 */
export const ucBigNumberCells = (uc: UcUnidade): ProtoStatCell[] => {
  const caption = ucLegenda(uc, `CNUC ${UC_CNUC_EDICAO}`);
  const cell = (
    key: UcBigNumberKey,
    value: string,
    wrapValue = false,
  ): ProtoStatCell => ({
    icon: CONSERVACAO_ICON,
    label: UC_BIG_NUMBER_TITLES[key],
    value,
    caption,
    info: UC_BIG_NUMBER_INFO[key],
    wrapValue,
  });

  return [
    cell("area", formatUcArea(uc.areaHa)),
    cell("ano", uc.ano),
    cell("grupo", uc.grupo, true),
    cell("categoria", uc.categoria, true),
    cell("esfera", uc.esfera, true),
    cell("biomas", formatUcBiomas(uc.biomas), true),
  ];
};

/**
 * Linha A da aba: seis big numbers em três colunas (carrossel até 700 px).
 *
 * @example <ConservacaoUnidadeBigNumbers unidade={aldeia} state="ok" onRetry={retry} />
 */
export const ConservacaoUnidadeBigNumbers = ({
  unidade,
  state,
  onRetry,
}: ConservacaoUnidadeCardProps) => (
  <ProtoStatCards
    label="Números da Unidade de Conservação"
    cells={ucBigNumberCells(unidade)}
    state={state}
    onRetry={onRetry}
    variant="trio"
    cellStyle="bigNumber"
  />
);
