"use client";

import { useId } from "react";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import {
  mesesDoAno,
  mesLabel,
  type PeriodosMensais,
} from "@/features/panels/periodoMensal";

/**
 * Campo "Mês" dos painéis mensais: um mês só, entre os que o ano tem dado.
 * Entra depois do Ano (`extraFields.afterYear` do `ProtoTerritorialFilters`).
 *
 * @example <ProtoMesField periodos={data.periodos} ano={2026} mes={8} onChange={(mes) => change({ ...selection, mes })} look={look} />
 */
export const ProtoMesField = ({
  periodos,
  ano,
  mes,
  onChange,
  look,
}: {
  periodos: PeriodosMensais;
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
      options={mesesDoAno(periodos, ano).map((value) => ({
        value: String(value),
        label: mesLabel(value),
      }))}
      onChange={([value]) => onChange(Number(value))}
      {...look}
    />
  );
};
