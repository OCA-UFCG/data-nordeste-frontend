"use client";

import { useId } from "react";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";

// Todos marcados viram `undefined` (o padrão, sem `?ano=` na URL); nenhum
// marcado fica `[]`.
const toAnos = (next: string[], total: number): number[] | undefined =>
  next.length === total ? undefined : next.map(Number).sort((a, b) => b - a);

/**
 * Filtro "Ano" do painel: lista de marcar com os anos de criação de UC da
 * Área, que começa toda marcada, com "Todos" no topo para marcar ou
 * desmarcar a lista inteira (decisão de 02/12/2026). Os cards (menos o
 * acumulado) mostram só as UCs criadas nos anos marcados. Entra pelo
 * `extraFields.year` do `ProtoTerritorialFilters`, no lugar do Ano de escolha
 * única.
 *
 * @example <ConservacaoAnoField look={look} anos={[2025, 1946]} values={[1946]} onChange={setAnos} />
 */
export const ConservacaoAnoField = ({
  look,
  anos,
  values,
  onChange,
}: {
  look: ComboboxLook;
  anos: readonly number[];
  values?: readonly number[];
  onChange: (anos: number[] | undefined) => void;
}) => {
  const id = useId();

  return (
    <MultiSelectCombobox
      id={`${id}-ano`}
      label="Ano"
      plural="anos"
      allLabel="Todos"
      values={(values ?? anos).map(String)}
      options={anos.map((ano) => ({ value: String(ano), label: String(ano) }))}
      onChange={(next) => onChange(toAnos(next, anos.length))}
      {...look}
    />
  );
};
