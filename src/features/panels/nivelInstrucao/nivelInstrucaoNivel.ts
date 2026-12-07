import {
  buildNivelCorIdadeGrid,
  type NivelFaixaShares,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import {
  ADULTOS_SQL,
  NIVEL_RACA_VIEW,
  NIVEL_VIEW,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import {
  buildTerritorialWhere,
  toNullableNumber,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// Consultas de uma aba de nível (Superior hoje; Sem Instrução, Fundamental e
// Médio depois): o mesmo SQL com a coluna do nível trocada.

// `adultos`: adultos com o nível; `total`: todos os adultos (25 anos ou mais)
// do recorte; `pct`: adultos ÷ total, de 0 a 100.
export type NivelResumo = { adultos: number; total: number; pct: number };

// Adultos com o nível em cada censo.
export type NivelAno = { ano: number; adultos: number };

// `pct` com uma casa: o tooltip e a classe do mapa leem o mesmo número.
export type NivelMapaMunicipio = {
  cdMun: string;
  uf: string;
  nome: string;
  pct: number;
};

export type NivelEstado = { uf: string; pct: number };

// DO NOT CHANGE: vira nome de coluna no SQL; nunca use o valor vindo da URL.
// São os aliases de NIVEIS em NIVEL_VIEW.
const NIVEL_COLUMN: Record<NivelKey, string> = {
  sem: "sem",
  fund: "fund",
  medio: "medio",
  sup: "sup",
};

const pctSql = (nivel: NivelKey) =>
  `100.0 * SUM(${NIVEL_COLUMN[nivel]}) / NULLIF(SUM(${ADULTOS_SQL}), 0)`;

const whereFor = (filters: TerritorialFilters, byYear: boolean) =>
  buildTerritorialWhere(filters, { byYear, byMunicipality: true });

// Como no analfabetismo, o mapa e os estados mostram a área inteira e por
// isso ignoram Estado e Município do filtro.
const whereArea = ({ ano, area }: TerritorialFilters) =>
  whereFor({ ano, area }, true);

const roundTenth = (value: number) => Math.round(value * 10) / 10;

/**
 * Adultos com o nível e o total de adultos do recorte no ano; null quando o
 * recorte não tem adultos.
 *
 * @example await loadNivelResumo(query, "sup", filters) // { adultos: 4494747, total: 34529135, pct: 13.02 }
 */
export const loadNivelResumo = async (
  query: SqlQuery,
  nivel: NivelKey,
  filters: TerritorialFilters,
): Promise<NivelResumo | null> => {
  const where = whereFor(filters, true);
  const [row] = await query<{ adultos: NumericCell; total: NumericCell }>(
    `SELECT SUM(${NIVEL_COLUMN[nivel]}) AS adultos, SUM(${ADULTOS_SQL}) AS total
     FROM ${NIVEL_VIEW} WHERE ${where.sql}`,
    where.params,
  );
  const total = toNumber(row?.total ?? null);

  if (!row || total <= 0) return null;
  const adultos = toNumber(row.adultos);

  return { adultos, total, pct: (100 * adultos) / total };
};

/**
 * Adultos com o nível nos três censos, qualquer que seja o Ano do filtro.
 *
 * @example await loadNivelSerie(query, "sup", filters) // [{ ano: 2000, adultos: 779993 }, …]
 */
export const loadNivelSerie = async (
  query: SqlQuery,
  nivel: NivelKey,
  filters: TerritorialFilters,
): Promise<NivelAno[]> => {
  const where = whereFor(filters, false);
  const rows = await query<{ ano: NumericCell; adultos: NumericCell }>(
    `SELECT ano, SUM(${NIVEL_COLUMN[nivel]}) AS adultos
     FROM ${NIVEL_VIEW} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({
    ano: toNumber(row.ano),
    adultos: toNumber(row.adultos),
  }));
};

type MunicipioRow = {
  cd_mun: string;
  sigla_uf: string;
  municipio_uf: string;
  pct: NumericCell;
};

/**
 * Percentual de adultos com o nível em cada município da área no ano.
 *
 * @example await loadNivelMapa(query, "sup", filters) // [{ cdMun: "2927408", uf: "BA", nome: "Salvador (BA)", pct: 21.4 }, …]
 */
export const loadNivelMapa = async (
  query: SqlQuery,
  nivel: NivelKey,
  filters: TerritorialFilters,
): Promise<NivelMapaMunicipio[]> => {
  const where = whereArea(filters);
  const rows = await query<MunicipioRow>(
    `SELECT cd_mun, sigla_uf, municipio_uf, ${pctSql(nivel)} AS pct
     FROM ${NIVEL_VIEW} WHERE ${where.sql}
     GROUP BY cd_mun, sigla_uf, municipio_uf HAVING SUM(${ADULTOS_SQL}) > 0
     ORDER BY municipio_uf`,
    where.params,
  );

  return rows.map((row) => ({
    cdMun: row.cd_mun.trim(),
    uf: row.sigla_uf.trim(),
    nome: row.municipio_uf,
    pct: roundTenth(toNumber(row.pct)),
  }));
};

/**
 * Percentual de adultos com o nível em cada estado, só com os municípios da
 * área (o hover por estado do mapa).
 *
 * @example await loadNivelEstados(query, "sup", filters) // [{ uf: "BA", pct: 12.1 }, …]
 */
export const loadNivelEstados = async (
  query: SqlQuery,
  nivel: NivelKey,
  filters: TerritorialFilters,
): Promise<NivelEstado[]> => {
  const where = whereArea(filters);
  const rows = await query<{ sigla_uf: string; pct: NumericCell }>(
    `SELECT sigla_uf, ${pctSql(nivel)} AS pct FROM ${NIVEL_VIEW}
     WHERE ${where.sql} GROUP BY sigla_uf HAVING SUM(${ADULTOS_SQL}) > 0
     ORDER BY sigla_uf`,
    where.params,
  );

  return rows.map((row) => ({
    uf: row.sigla_uf.trim(),
    pct: roundTenth(toNumber(row.pct)),
  }));
};

// Parte de cada faixa no total do nível da mesma cor ou raça: a janela soma as
// faixas de cada cor, e as barras de uma cor somam 100%.
const corIdadeShareSql = (nivel: NivelKey) =>
  `100.0 * SUM(${NIVEL_COLUMN[nivel]}) / NULLIF(SUM(SUM(${NIVEL_COLUMN[nivel]}))
     OVER (PARTITION BY cor_ou_raca), 0)`;

/**
 * Para cada cor ou raça, como os adultos com o nível se dividem entre as
 * faixas etárias. Usa a tabela por cor ou raça (NIVEL_RACA_VIEW); "Sem
 * declaração" sai do gráfico.
 *
 * @example (await loadNivelCorIdade(query, "sup", filters))[0].faixa // "25 a 29 anos"
 */
export const loadNivelCorIdade = async (
  query: SqlQuery,
  nivel: NivelKey,
  filters: TerritorialFilters,
): Promise<NivelFaixaShares[]> => {
  const where = whereFor(filters, true);
  const rows = await query<{ faixa: string; cor: string; share: NumericCell }>(
    `SELECT faixa_etaria AS faixa, cor_ou_raca AS cor,
       ${corIdadeShareSql(nivel)} AS share
     FROM ${NIVEL_RACA_VIEW}
     WHERE ${where.sql} AND cor_ou_raca <> 'Sem declaração'
     GROUP BY faixa_etaria, cor_ou_raca`,
    where.params,
  );

  return buildNivelCorIdadeGrid(
    rows.map((row) => ({ ...row, share: toNullableNumber(row.share) })),
  );
};
