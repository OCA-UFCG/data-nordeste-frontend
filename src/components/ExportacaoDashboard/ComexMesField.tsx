"use client";

import { useId } from "react";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import {
  type ExportacaoPeriodos,
  mesesDoAno,
  mesLabel,
} from "@/features/panels/exportacao/exportacaoFilters";

/**
 * Campo "Mês" dos painéis de comércio exterior (exportação e balança): um mês
 * só, entre os que têm dado no ano escolhido.
 *
 * @example <ComexMesField periodos={panel.periodos} ano={2026} mes={8} onChange={(mes) => change({ ...selection, mes })} look={look} />
 */
export const ComexMesField = ({
  periodos,
  ano,
  mes,
  onChange,
  look,
}: {
  periodos: ExportacaoPeriodos;
  ano: number;
  mes: number;
  onChange: (mes: number) => void;
  look: ComboboxLook;
}) => {
  const id = useId();

  return (
    <MultiSelectCombobox
      id={`${id}-mes`}
      label="Mês"
      plural="meses"
      single
      required
      values={[String(mes)]}
      options={mesesDoAno(periodos, ano).map((item) => ({
        value: String(item),
        label: mesLabel(item),
      }))}
      onChange={([value]) => onChange(Number(value))}
      {...look}
    />
  );
};
