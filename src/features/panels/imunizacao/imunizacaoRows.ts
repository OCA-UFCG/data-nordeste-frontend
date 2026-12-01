import type { YearRange } from "@/features/panels/territorialFilters";

// INTENTIONAL: 2026 fica fora. É o ano em curso e o banco o traz incoerente
// (coberturas do ano parcial acima das dos anos fechados: Penta no Nordeste
// 103,97% em 2026 contra 88,39% em 2025; INC-5 do inventário do banco). O
// painel Power BI e a base do catálogo também param em 2025.
// INTENTIONAL: 2023 também fica fora. Nele o banco não tem a Influenza (todo o
// público "Multifaixa etária") nem a Hepatite B ≤ 1 e ≤ 2 dias: o total do
// Nordeste cai para 9,5 mi de doses contra 16,6 mi em 2025 por ter menos
// vacinas na conta, e a coluna Multifaixa fica vazia (conferido no gamma em
// 01/12/2026). 2024 e 2025 têm 19 vacinas cada: só troca o reforço da pólio
// oral (2024) pelo da VIP (2025), como no calendário do Ministério.
export const IMUNIZACAO_YEARS: YearRange = { first: 2024, last: 2025 };

/**
 * Subconsulta com as linhas de `sau_imunizacao.vw_imunizacao_anual` no formato
 * do painel: uma linha por município, ano e vacina, com as colunas de recorte
 * que buildTerritorialWhere e a malha do mapa esperam.
 * IMPORTANT: na view, `cd_mun` é inteiro; o cast/TRIM dá a ele o formato da
 * malha e dos filtros (texto de 7 dígitos). `categoria` é o público-alvo
 * etário do calendário ("Ao nascer", …, "Multifaixa etária"; conferido no
 * gamma em 01/12/2026).
 *
 * @example `SELECT SUM(doses) FROM ${IMUNIZACAO_ROWS} WHERE ano = 2025`
 */
export const IMUNIZACAO_ROWS = `(SELECT TRIM(cd_mun::text) AS cd_mun, nm_mun,
    sigla_uf, uf AS estado_uf, ano::int AS ano, ne AS nordeste,
    semi_21 AS semiarido, caat_24 AS caatinga, aas_21 AS sudene,
    vacina, categoria AS publico_alvo, meta_cobertura,
    populacao AS publico, doses_aplicadas AS doses
  FROM sau_imunizacao.vw_imunizacao_anual) AS imunizacao`;

// INTENTIONAL: as opções de Estado e Município são as que têm público-alvo no
// ano; um município sem nenhuma vacina abriria o painel vazio.
export const IMUNIZACAO_MUNICIPIOS = `(SELECT DISTINCT cd_mun,
    nm_mun || ' (' || sigla_uf || ')' AS municipio_uf, sigla_uf, estado_uf,
    ano, nordeste, semiarido, caatinga, sudene
  FROM ${IMUNIZACAO_ROWS}
  WHERE publico > 0) AS municipios`;
