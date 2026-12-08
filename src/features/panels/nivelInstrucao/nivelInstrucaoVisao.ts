import {
  NIVEL_INSTRUCAO_YEAR_RANGE,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import {
  buildTerritorialSearch,
  firstValue,
  type SearchParams,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";

export type NivelInstrucaoVisao =
  | "geral"
  | "sem"
  | "fund"
  | "medio"
  | "superior";

// Mesmo formato do `ProtoVisao` da barra de abas, sem importar componente.
type NivelInstrucaoVisaoTab = {
  key: NivelInstrucaoVisao;
  label: string;
  disabled?: boolean;
};

// As abas do Figma, na ordem dele. `key` vai para a URL (`?visao=`). Geral e
// Ensino Superior entraram no PR #505; Sem Instrução, Fundamental e Médio, em
// seguida, como abas de etapa (as mesmas peças do Superior, sem as áreas).
// `disabled` segue no tipo para uma aba futura entrar desabilitada.
export const NIVEL_INSTRUCAO_VISOES: readonly NivelInstrucaoVisaoTab[] = [
  { key: "geral", label: "Geral" },
  { key: "sem", label: "Sem Instrução" },
  { key: "fund", label: "Ensino Fundamental" },
  { key: "medio", label: "Ensino Médio" },
  { key: "superior", label: "Ensino Superior" },
];

const DEFAULT_VISAO: NivelInstrucaoVisao = "geral";

// As abas de um nível (as "etapas"): todas menos a Geral.
export type NivelInstrucaoEtapaVisao = Exclude<NivelInstrucaoVisao, "geral">;

// DO NOT CHANGE: a coluna do SQL sai deste mapa fixo, nunca do texto de
// `?visao=` (ver NIVEL_COLUMN em nivelInstrucaoNivel.ts). A URL diz
// "superior"; a coluna, "sup".
export const NIVEL_VISAO_ETAPA: Record<NivelInstrucaoEtapaVisao, NivelKey> = {
  sem: "sem",
  fund: "fund",
  medio: "medio",
  superior: "sup",
};

/**
 * A aba aberta pela URL. Visão desconhecida ou desabilitada abre a Geral.
 *
 * @example parseNivelInstrucaoVisao({ visao: "superior" }) // "superior"
 */
export const parseNivelInstrucaoVisao = (
  params: SearchParams,
): NivelInstrucaoVisao => {
  const value = firstValue(params.visao);
  const visao = NIVEL_INSTRUCAO_VISOES.find(
    (item) => item.key === value && !item.disabled,
  );

  return visao?.key ?? DEFAULT_VISAO;
};

/**
 * Query string ao trocar de aba: mantém os filtros territoriais, que valem
 * em todas as abas, e troca só o `visao`. A Geral é o padrão e não aparece na URL.
 *
 * @example buildNivelInstrucaoVisaoSearch("ano=2010", "superior") // "?ano=2010&visao=superior"
 */
export const buildNivelInstrucaoVisaoSearch = (
  currentSearch: string,
  visao: NivelInstrucaoVisao,
): string => {
  const params = new URLSearchParams(currentSearch);

  params.delete("visao");
  if (visao !== DEFAULT_VISAO) params.set("visao", visao);
  const search = params.toString();

  return search ? `?${search}` : "";
};

/**
 * Query string ao trocar um filtro dentro de uma aba: os filtros territoriais
 * (só o que difere do padrão) e o `visao` da aba aberta.
 *
 * IMPORTANT: `buildTerritorialSearch` sozinho monta a URL do zero e perderia
 * o `?visao=`; o filtro trocado no Ensino Superior voltaria para a Geral.
 *
 * @example buildNivelInstrucaoSearch({ ano: 2010, area: "nordeste", uf: ["BA"] }, "superior") // "?ano=2010&uf=BA&visao=superior"
 */
export const buildNivelInstrucaoSearch = (
  filters: TerritorialFilters,
  visao: NivelInstrucaoVisao,
): string =>
  buildNivelInstrucaoVisaoSearch(
    buildTerritorialSearch(filters, NIVEL_INSTRUCAO_YEAR_RANGE),
    visao,
  );
