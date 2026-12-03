import {
  firstValue,
  type SearchParams,
} from "@/features/panels/territorialFilters";
import type { InovaCulturaPanelData } from "@/features/panels/inovaCultura/inovaCulturaPanel";

// As duas abas do Power BI: "Projetos por estados" e "Projetos por categoria".
export const INOVA_VISOES = [
  { key: "estados", label: "Projetos por estados" },
  { key: "categoria", label: "Projetos por categoria" },
] as const;

export type InovaVisao = (typeof INOVA_VISOES)[number]["key"];

// `uf` só vale na aba de estados; `categoria` só na aba de categoria. A aba
// fica nos filtros porque ela muda o que a página mostra.
export type InovaFilters = {
  visao: InovaVisao;
  uf: string | null;
  categoria: string | null;
};

export const DEFAULT_INOVA_FILTERS: InovaFilters = {
  visao: "estados",
  uf: null,
  categoria: null,
};

const UF_PATTERN = /^[A-Z]{2}$/;
const CATEGORIA_MAX_LENGTH = 120;

const parseVisao = (value: string | undefined): InovaVisao =>
  INOVA_VISOES.find((item) => item.key === value)?.key ?? "estados";

const parseUf = (value: string | undefined, visao: InovaVisao) => {
  if (visao !== "estados" || !value || !UF_PATTERN.test(value)) return null;

  return value;
};

// Categorias têm vírgulas e acentos no nome; o limite evita URL sem sentido.
const parseCategoria = (value: string | undefined, visao: InovaVisao) => {
  const categoria = value?.trim();
  if (visao !== "categoria" || !categoria) return null;

  return categoria.length <= CATEGORIA_MAX_LENGTH ? categoria : null;
};

/**
 * Lê os filtros da URL (`visao`, `uf`, `cat`). Valor inválido cai no padrão e
 * a chave que não serve à aba escolhida é descartada.
 *
 * @example parseInovaFilters({ visao: "categoria", cat: "Audiovisual, e sua indústria" }) // { visao: "categoria", uf: null, categoria: "Audiovisual, e sua indústria" }
 */
export const parseInovaFilters = (params: SearchParams): InovaFilters => {
  const visao = parseVisao(firstValue(params.visao));

  return {
    visao,
    uf: parseUf(firstValue(params.uf), visao),
    categoria: parseCategoria(firstValue(params.cat), visao),
  };
};

/**
 * Busca da URL dos filtros: vazia no padrão; senão, a aba e só a chave da aba.
 * URLSearchParams faz o escape de acentos, vírgulas e espaços da categoria.
 *
 * @example buildInovaSearch({ visao: "estados", uf: "BA", categoria: null }) // "?uf=BA"
 */
export const buildInovaSearch = (filters: InovaFilters): string => {
  // WARNING: não use isDefaultInovaFilters aqui; ele ignora a aba, e a aba de
  // categoria sem seleção perderia o `?visao=` (recarregar voltava a estados).
  const params = new URLSearchParams();

  if (filters.visao !== "estados") params.set("visao", filters.visao);
  if (filters.visao === "estados" && filters.uf) params.set("uf", filters.uf);
  if (filters.visao === "categoria" && filters.categoria)
    params.set("cat", filters.categoria);
  const search = params.toString();

  return search ? `?${search}` : "";
};

/**
 * Os filtros estão no padrão? A aba não conta: "Limpar filtros" a mantém
 * (uma seleção de UF ou categoria é o que o usuário limpa).
 *
 * @example isDefaultInovaFilters({ visao: "categoria", uf: null, categoria: null }) // true
 */
export const isDefaultInovaFilters = (filters: InovaFilters): boolean =>
  filters.uf === null && filters.categoria === null;

/**
 * Tira da seleção a UF ou a categoria que não existem nos dados, para a
 * página não filtrar por algo sem linhas.
 *
 * @example sanitizeInovaFilters({ visao: "estados", uf: "XX", categoria: null }, data) // { visao: "estados", uf: null, categoria: null }
 */
export const sanitizeInovaFilters = (
  filters: InovaFilters,
  data: InovaCulturaPanelData,
): InovaFilters => {
  // WARNING: com o painel vazio (falha na consulta) os filtros ficam como vieram
  // da URL; descartar tudo aqui apagaria a seleção antes de o usuário tentar de novo.
  if (data.linhas.length === 0) return filters;
  const ufs = new Set(data.linhas.map((linha) => linha.uf));
  const categorias = new Set(data.linhas.map((linha) => linha.categoria));

  return {
    ...filters,
    uf: filters.uf && ufs.has(filters.uf) ? filters.uf : null,
    categoria:
      filters.categoria && categorias.has(filters.categoria)
        ? filters.categoria
        : null,
  };
};
