import type { BalancaFilters } from "@/features/panels/balanca/balancaFilters";
import {
  COMEX_ANO_MES,
  COMEX_MATVIEW,
} from "@/features/panels/exportacao/exportacaoRows";
import { anoMes } from "@/features/panels/periodoMensal";
import {
  buildTerritorialWhere,
  type SqlWhere,
} from "@/features/panels/territorialSql";

/**
 * Exportações e importações por município e mês, com a UF e as colunas de
 * área: a mesma matview do painel de exportação, agora com as duas operações
 * (`tipo` = "Exportação" ou "Importação"). Só a área da Sudene, como a
 * matview. `ano_mes` é AAAAMM e usa a expressão do índice da matview.
 *
 * @example `SELECT tipo, SUM(fob) FROM ${BALANCA_ROWS} WHERE ano_mes = 202608 GROUP BY tipo`
 */
export const BALANCA_ROWS = `(SELECT m.co_mun AS cd_mun, mu.sg_uf AS sigla_uf,
    m.co_ano AS ano, ${COMEX_ANO_MES} AS ano_mes,
    m.tipo_operacao AS tipo, m.vl_fob AS fob,
    a.nordeste, a.semiarido, a.caatinga, a.sudene
  FROM ${COMEX_MATVIEW} m
  JOIN eco_comercio_exterior.areadeinteresse a ON a.cd_mun = m.co_mun
  JOIN eco_comercio_exterior.municipios mu ON mu.co_mun = m.co_mun) AS balanca`;

// INTENTIONAL: as opções de Estado e Município são os que exportaram ou
// importaram algo no ano (um município sem comércio exterior abriria o painel
// vazio). O nome segue o do painel de exportação (`carac_mun.novos_nomes`
// antes do nome da SECEX).
export const BALANCA_MUNICIPIOS = `(SELECT x.cd_mun,
    COALESCE(nn.nm_mun::text, mu.no_mun_min) || ' (' || mu.sg_uf || ')' AS municipio_uf,
    mu.sg_uf AS sigla_uf, e.no_uf AS estado_uf, x.ano,
    a.nordeste, a.semiarido, a.caatinga, a.sudene
  FROM (SELECT DISTINCT m.co_mun AS cd_mun, m.co_ano AS ano
    FROM ${COMEX_MATVIEW} m) x
  JOIN eco_comercio_exterior.areadeinteresse a ON a.cd_mun = x.cd_mun
  JOIN eco_comercio_exterior.municipios mu ON mu.co_mun = x.cd_mun
  JOIN eco_comercio_exterior.estados e ON e.sg_uf_mun = mu.sg_uf
  LEFT JOIN carac_mun.novos_nomes nn ON btrim(nn.cd_mun::text) = x.cd_mun)
  AS municipios`;

// Período de cada consulta: o mês escolhido (números e mapa), o ano escolhido
// (séries mensais) ou todos os anos (séries anuais).
export type BalancaPeriodo = "mes" | "ano" | "todos";

export type BalancaScope = { periodo: BalancaPeriodo; byPlace: boolean };

/**
 * WHERE das consultas da balança: área, período e, quando o card recorta
 * pelo lugar, UF e município. Os parâmetros seguem a numeração dos
 * territoriais.
 *
 * @example buildBalancaWhere(filters, { periodo: "mes", byPlace: true }).sql // "nordeste = 'Sim' AND ano_mes = $1"
 */
export const buildBalancaWhere = (
  filters: BalancaFilters,
  { periodo, byPlace }: BalancaScope,
): SqlWhere => {
  const territorial = buildTerritorialWhere(
    { ...filters, uf: byPlace ? filters.uf : undefined },
    { byYear: false, byMunicipality: byPlace },
  );
  const params = [...territorial.params];
  const conditions = [territorial.sql];

  if (periodo === "mes") {
    params.push(anoMes(filters.ano, filters.mes));
    conditions.push(`ano_mes = $${params.length}`);
  }
  if (periodo === "ano") {
    params.push(filters.ano);
    conditions.push(`ano = $${params.length}`);
  }

  return { sql: conditions.join(" AND "), params };
};
