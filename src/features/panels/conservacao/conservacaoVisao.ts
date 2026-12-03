import {
  firstValue,
  type SearchParams,
} from "@/features/panels/territorialFilters";

export type ConservacaoVisao = "geral" | "unidade";

// Mesmo formato do `ProtoVisao` da barra de abas, sem importar componente.
type ConservacaoVisaoTab = {
  key: ConservacaoVisao;
  label: string;
  disabled?: boolean;
};

// As abas do Figma, na ordem dele. `key` vai para a URL (`?visao=`).
// INTENTIONAL: a "Visão por Unidade de Conservação" aparece desabilitada até
// o PR dela entrar; ao ligá-la, tire o `disabled` daqui.
export const CONSERVACAO_VISOES: readonly ConservacaoVisaoTab[] = [
  { key: "geral", label: "Visão geral" },
  {
    key: "unidade",
    label: "Visão por Unidade de Conservação",
    disabled: true,
  },
];

const DEFAULT_VISAO: ConservacaoVisao = "geral";

/**
 * A aba aberta pela URL. Visão desconhecida ou desabilitada abre a geral.
 *
 * @example parseConservacaoVisao({ visao: "unidade" }) // "geral" enquanto ela estiver desabilitada
 */
export const parseConservacaoVisao = (
  params: SearchParams,
): ConservacaoVisao => {
  const value = firstValue(params.visao);
  const visao = CONSERVACAO_VISOES.find(
    (item) => item.key === value && !item.disabled,
  );

  return visao?.key ?? DEFAULT_VISAO;
};

/**
 * Query string ao trocar de aba: mantém os filtros das duas abas (os da
 * geral e o `uc` da por unidade, que não colidem) e troca só o `visao`. A
 * geral é o padrão e não aparece na URL.
 *
 * @example buildConservacaoVisaoSearch("ano=2010", "unidade") // "?ano=2010&visao=unidade"
 */
export const buildConservacaoVisaoSearch = (
  currentSearch: string,
  visao: ConservacaoVisao,
): string => {
  const params = new URLSearchParams(currentSearch);

  params.delete("visao");
  if (visao !== DEFAULT_VISAO) params.set("visao", visao);
  const search = params.toString();

  return search ? `?${search}` : "";
};
