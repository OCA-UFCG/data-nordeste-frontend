import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  buildCagedWhere,
  CAGED_PERFIL_ROWS,
  CAGED_ROWS,
} from "@/features/panels/caged/cagedRows";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

export type CagedCategoria = { codigo: number; nome: string; saldo: number };

// Saldo de cada sexo; null quando o recorte não tem a categoria.
export type CagedSexo = { feminino: number | null; masculino: number | null };

export type CagedPerfil = {
  sexo: CagedSexo;
  escolaridade: CagedCategoria[];
  faixaEtaria: CagedCategoria[];
  racaCor: CagedCategoria[];
};

export type CagedMunicipio = { code: string; uf: string; saldo: number };

export type CagedDemografia = {
  perfil: CagedPerfil;
  municipios: CagedMunicipio[];
};

export type CagedPerfilRow = {
  dimensao: string;
  cd_categoria: NumericCell;
  nm_categoria: string;
  saldo: NumericCell;
};

// A view escreve "Não Identificado" em raça ou cor; o painel usa minúscula
// depois da primeira palavra, como em "Não informada".
const NOMES_DA_VIEW: Record<string, string> = {
  "Não Identificado": "Não identificado",
};

const toCategoria = (row: CagedPerfilRow): CagedCategoria => ({
  codigo: toNumber(row.cd_categoria),
  nome: NOMES_DA_VIEW[row.nm_categoria] ?? row.nm_categoria,
  saldo: toNumber(row.saldo),
});

// INTENTIONAL: escolaridade e faixa etária do maior código para o menor, a
// ordem do Figma (pós-graduação e "Desconhecidos" no topo, analfabeto e "Até
// 17 anos" embaixo). Raça ou cor na ordem do IBGE (branca, preta, parda,
// amarela, indígena, depois os não declarados), que é a dos códigos.
const ORDEM = {
  escolaridade: -1,
  faixa_etaria: -1,
  raca_cor: 1,
} as const;

const categoriasDe = (
  rows: readonly CagedPerfilRow[],
  dimensao: keyof typeof ORDEM,
): CagedCategoria[] =>
  rows
    .filter((row) => row.dimensao === dimensao)
    .map(toCategoria)
    .sort((a, b) => ORDEM[dimensao] * (a.codigo - b.codigo));

const saldoDoSexo = (rows: readonly CagedPerfilRow[], nome: string) => {
  const row = rows.find(
    (item) => item.dimensao === "sexo" && item.nm_categoria === nome,
  );

  return row ? toNumber(row.saldo) : null;
};

/**
 * Separa as linhas da `vw_caged_perfil` nas dimensões dos cards da aba
 * Demografia: os dois números por sexo e as barras de escolaridade, faixa
 * etária e raça ou cor, cada uma na sua ordem.
 *
 * @example montarPerfil(rows).sexo // { feminino: 19196, masculino: 40160 }
 */
export const montarPerfil = (rows: readonly CagedPerfilRow[]): CagedPerfil => ({
  sexo: {
    feminino: saldoDoSexo(rows, "Mulher"),
    masculino: saldoDoSexo(rows, "Homem"),
  },
  escolaridade: categoriasDe(rows, "escolaridade"),
  faixaEtaria: categoriasDe(rows, "faixa_etaria"),
  racaCor: categoriasDe(rows, "raca_cor"),
});

// Perfil do mês com o recorte completo (área, UF, município).
const loadPerfil = async (query: SqlQuery, filters: CagedFilters) => {
  const where = buildCagedWhere(filters, {
    periodo: { kind: "mes" },
    byUf: true,
    byMunicipality: true,
  });
  const rows = await query<CagedPerfilRow>(
    `SELECT dimensao, cd_categoria, nm_categoria, SUM(saldo) AS saldo
     FROM ${CAGED_PERFIL_ROWS} WHERE ${where.sql}
     GROUP BY dimensao, cd_categoria, nm_categoria`,
    where.params,
  );

  return montarPerfil(rows);
};

// PERF: o mapa recebe todos os municípios da área da Sudene, sem recorte de
// lugar (como o mapa da Exportação): os valores só mudam com ano e mês, e a
// malha não é refeita a cada filtro de lugar. Saldo negativo também pinta.
const loadMunicipios = async (
  query: SqlQuery,
  filters: CagedFilters,
): Promise<CagedMunicipio[]> => {
  const where = buildCagedWhere(
    { ...filters, area: "sudene" },
    { periodo: { kind: "mes" }, byUf: false, byMunicipality: false },
  );
  const rows = await query<{
    cd_mun: string;
    sigla_uf: string;
    saldo: NumericCell;
  }>(
    `SELECT cd_mun, sigla_uf, SUM(saldo) AS saldo FROM ${CAGED_ROWS}
     WHERE ${where.sql} GROUP BY cd_mun, sigla_uf`,
    where.params,
  );

  return rows.map((row) => ({
    code: row.cd_mun,
    uf: row.sigla_uf,
    saldo: toNumber(row.saldo),
  }));
};

/**
 * Dados da aba Demografia no mês filtrado: o perfil de quem foi admitido ou
 * desligado e o saldo de cada município do mapa.
 *
 * @example await loadCagedDemografia(queryDataDb, filters) // { perfil: { sexo: { feminino: 19196, … }, … }, municipios: [{ code: "2611606", uf: "PE", saldo: 1201 }, …] }
 */
export const loadCagedDemografia = async (
  query: SqlQuery,
  filters: CagedFilters,
): Promise<CagedDemografia> => {
  const [perfil, municipios] = await Promise.all([
    loadPerfil(query, filters),
    loadMunicipios(query, filters),
  ]);

  return { perfil, municipios };
};
