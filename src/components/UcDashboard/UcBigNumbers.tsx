"use client";

import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { UcCardProps } from "@/components/UcDashboard/ucCardProps";
import {
  UC_BIG_NUMBER_INFO,
  UC_BIG_NUMBER_TITLES,
  UC_ICON,
  type UcBigNumberKey,
} from "@/components/UcDashboard/ucUnidadeTexts";
import { formatUcArea, formatUcBiomas } from "@/features/panels/ucs/ucFormat";
import { ucNomeCurto } from "@/features/panels/ucs/ucNome";
import {
  UC_CNUC_EDICAO,
  type UcUnidade,
} from "@/features/panels/ucs/ucUnidadePanel";

/**
 * Os seis big numbers da UC, na ordem do Figma. Os quatro em texto quebram
 * linha ("Reserva de Desenvolvimento Sustentável" não cabe numa só).
 *
 * @example ucBigNumberCells(aldeia)[0].value // "31,7 Mil"
 */
export const ucBigNumberCells = (uc: UcUnidade): ProtoStatCell[] => {
  const caption = `${ucNomeCurto(uc.nome, uc.categoria)} · ${UC_CNUC_EDICAO}`;
  const cell = (
    key: UcBigNumberKey,
    value: string,
    wrapValue = false,
  ): ProtoStatCell => ({
    icon: UC_ICON,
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
 * @example <UcBigNumbers unidade={aldeia} state="ok" onRetry={retry} />
 */
export const UcBigNumbers = ({ unidade, state, onRetry }: UcCardProps) => (
  <ProtoStatCards
    label="Números da Unidade de Conservação"
    cells={ucBigNumberCells(unidade)}
    state={state}
    onRetry={onRetry}
    variant="trio"
    cellStyle="bigNumber"
  />
);
