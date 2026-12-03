import {
  CONSERVACAO_ALL_YEARS,
  type ConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoFilters";
import {
  buildTerritorialWhere,
  type SqlWhere,
} from "@/features/panels/territorialSql";

// Colunas territoriais com os nomes que `buildTerritorialWhere` e
// `resolveTerritorialSelection` esperam. A view não tem `sigla_uf`: sai do
// "Recife (PE)" de `mun_uf` (conferido: 0 linhas sem sigla em 02/12/2026).
// `0 AS ano` existe só porque as opções filtram `ano = $n`: elas são lidas
// com o ano 0 e valem para qualquer Ano do painel.
const PLACE_COLUMNS = `TRIM(cd_mun) AS cd_mun,
    SUBSTRING(mun_uf FROM '\\(([A-Z]{2})\\)$') AS sigla_uf,
    estado AS estado_uf, mun_uf AS municipio_uf,
    nordeste, semiarido, caatinga, sudene, 0 AS ano`;

// DO NOT CHANGE: `meio_ucs.vw_ucs` tem uma linha por par UC × município (e
// linhas de municípios sem UC, com `cd_cnuc` nulo). Contar ou somar direto
// nela repete a UC em cada município que ela toca; leia de `ucsCte`.
export const CONSERVACAO_VIEW = `(SELECT ${PLACE_COLUMNS},
    cd_cnuc, nm_uc, ano_uc, esfera, area_ha, grupo_manejo, cat_manejo,
    plano_manejo
  FROM meio_ucs.vw_ucs) ucs_municipios`;

// Uma linha por município, para as opções de Estado e Município.
export const CONSERVACAO_PLACES_VIEW = `(SELECT DISTINCT ${PLACE_COLUMNS}
  FROM meio_ucs.vw_ucs) ucs_lugares`;

export type ConservacaoScope = { byYear: boolean };

/**
 * WHERE do recorte: Área, Estado e Município como nos outros painéis, mais a
 * Esfera e os anos de criação marcados ("Todos" não corta).
 *
 * @example buildConservacaoWhere({ ano: 0, anos: [2010], area: "nordeste" }, { byYear: true }).params // [[2010]]
 */
export const buildConservacaoWhere = (
  filters: ConservacaoFilters,
  { byYear }: ConservacaoScope,
): SqlWhere => {
  const places = buildTerritorialWhere(
    { ...filters, ano: CONSERVACAO_ALL_YEARS },
    { byYear: false, byMunicipality: true },
  );
  const conditions = [places.sql, "cd_cnuc IS NOT NULL"];
  const params = [...places.params];
  const add = (toCondition: (param: string) => string, value: unknown) => {
    params.push(value);
    conditions.push(toCondition(`$${params.length}`));
  };

  // Um array no `= ANY($n)`, que o pg envia como parâmetro. `[]` (nenhum
  // ano marcado) não casa com linha nenhuma: os cards ficam sem UC.
  if (byYear && filters.anos) {
    add((param) => `ano_uc::int = ANY(${param})`, filters.anos);
  }
  if (filters.esfera) add((param) => `esfera = ${param}`, filters.esfera);

  return { sql: conditions.join(" AND "), params };
};

/**
 * CTE `ucs`: as UCs do recorte, uma linha por UC. Os atributos da UC são
 * iguais em todas as linhas dela (conferido em 02/12/2026), então qualquer
 * linha serve.
 *
 * @example ucsCte(where) // "WITH ucs AS (SELECT DISTINCT ON (cd_cnuc) ...)"
 */
export const ucsCte = (where: SqlWhere): string =>
  `WITH ucs AS (SELECT DISTINCT ON (cd_cnuc) cd_cnuc, nm_uc, ano_uc, area_ha,
      grupo_manejo, cat_manejo, plano_manejo
    FROM ${CONSERVACAO_VIEW} WHERE ${where.sql})`;
