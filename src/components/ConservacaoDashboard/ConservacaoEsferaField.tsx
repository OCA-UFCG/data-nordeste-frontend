"use client";

import { useId } from "react";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import {
  CONSERVACAO_ESFERAS,
  type ConservacaoEsfera,
} from "@/features/panels/conservacao/conservacaoFilters";

// "Todos" é uma opção (valor vazio), não a ausência de escolha: o campo é
// obrigatório, como o Ano e a Área, e não tem "Limpar seleção".
const ESFERA_OPTIONS = [
  { value: "", label: "Todos" },
  ...CONSERVACAO_ESFERAS.map((esfera) => ({ value: esfera, label: esfera })),
];

/**
 * Filtro "Esfera" do painel, no visual dos campos territoriais (entra pelo
 * `extraFields` do `ProtoTerritorialFilters`).
 *
 * @example <ConservacaoEsferaField look={look} value="Federal" onChange={setEsfera} />
 */
export const ConservacaoEsferaField = ({
  look,
  value,
  onChange,
}: {
  look: ComboboxLook;
  value?: ConservacaoEsfera;
  onChange: (esfera: ConservacaoEsfera | undefined) => void;
}) => {
  const id = useId();

  return (
    <MultiSelectCombobox
      id={`${id}-esfera`}
      label="Esfera"
      plural="esferas"
      single
      required
      values={[value ?? ""]}
      options={ESFERA_OPTIONS}
      onChange={([esfera]) =>
        onChange(esfera ? (esfera as ConservacaoEsfera) : undefined)
      }
      {...look}
    />
  );
};
