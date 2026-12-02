import {
  alfabetizacaoRows,
  temSerieHistorica,
  type AlfabetizacaoGrupo,
} from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  buildTerritorialWhere,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// INTENTIONAL: as opções de Estado e Município são só onde há a população do
// painel com 15 anos ou mais (879 municípios com quilombolas no Nordeste). Os
// outros abririam o painel vazio.
const municipiosSql = (rows: string) => `(SELECT DISTINCT cd_mun,
    nm_mun || ' (' || sigla_uf || ')' AS municipio_uf, sigla_uf, estado_uf,
    ano, nordeste, semiarido, caatinga, sudene
  FROM ${rows}
  WHERE idade = 'Total' AND grupo_pop > 0) AS municipios`;

// As faixas do banco, da mais velha para a mais nova (de cima para baixo no
// card, como no Figma). As duas views têm as mesmas. WARNING: o Figma
// quilombola separa "15 a 17" e "18 e 19 anos", mas o banco só tem "15 a 19
// anos"; o indígena junta "15 a 24 anos", e o card mantém as duas faixas do
// banco, como no quilombola. O card mostra o que o banco tem.
export const ALFABETIZACAO_FAIXAS = [
  "65 anos ou mais",
  "55 a 64 anos",
  "45 a 54 anos",
  "35 a 44 anos",
  "25 a 34 anos",
  "20 a 24 anos",
  "15 a 19 anos",
] as const;

export type AlfabetizacaoContagem = {
  populacao: number;
  alfabetizados: number;
  naoAlfabetizados: number;
};

// Alfabetizados de 15 anos ou mais da população do painel, por sexo.
export type AlfabetizadosPorSexo = { mulheres: number; homens: number };

export type TaxaEstado = { sigla: string; nome: string; taxa: number };

export type TaxaFaixa = {
  faixa: string;
  homens: number | null;
  mulheres: number | null;
};

export type TaxaMunicipio = {
  code: string;
  name: string;
  uf: string;
  taxa: number;
};

// Um censo da série histórica, no recorte (sem o filtro de Ano).
export type AlfabetizacaoCenso = {
  ano: number;
  contagem: AlfabetizacaoContagem;
};

// `grupo`: a população do painel (quilombolas ou indígenas); `geral`: a
// população total do mesmo recorte.
export type AlfabetizacaoPanelData = TerritorialSelection & {
  grupo: AlfabetizacaoContagem;
  geral: AlfabetizacaoContagem;
  alfabetizadosPorSexo: AlfabetizadosPorSexo;
  estados: TaxaEstado[];
  faixas: TaxaFaixa[];
  mapa: TaxaMunicipio[];
  serie: AlfabetizacaoCenso[];
};

/**
 * Taxa de alfabetização em %, com uma casa (a precisão que o painel mostra e
 * que as classes do mapa usam). Sem população, não há taxa.
 *
 * @example taxaAlfabetizacao(541_313, 690_459) // 78.4
 */
export const taxaAlfabetizacao = (
  alfabetizados: number,
  populacao: number,
): number | null =>
  populacao > 0 ? Math.round((1000 * alfabetizados) / populacao) / 10 : null;

type TotaisRow = Record<
  | "grupo_pop"
  | "grupo_alf"
  | "grupo_nalf"
  | "geral_pop"
  | "geral_alf"
  | "geral_nalf"
  | "mulheres_alf"
  | "homens_alf",
  NumericCell
>;

const contagem = (
  populacao: NumericCell,
  alfabetizados: NumericCell,
  naoAlfabetizados: NumericCell,
): AlfabetizacaoContagem => ({
  populacao: toNumber(populacao),
  alfabetizados: toNumber(alfabetizados),
  naoAlfabetizados: toNumber(naoAlfabetizados),
});

const loadTotais = async (
  query: SqlQuery,
  rows: string,
  filters: TerritorialFilters,
) => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const [row] = await query<TotaisRow>(
    `SELECT SUM(grupo_pop) AS grupo_pop, SUM(grupo_alf) AS grupo_alf,
       SUM(grupo_nalf) AS grupo_nalf, SUM(geral_pop) AS geral_pop,
       SUM(geral_alf) AS geral_alf, SUM(geral_nalf) AS geral_nalf,
       SUM(mulheres_alf) AS mulheres_alf, SUM(homens_alf) AS homens_alf
     FROM ${rows} WHERE idade = 'Total' AND ${where.sql}`,
    where.params,
  );

  return {
    grupo: contagem(row?.grupo_pop, row?.grupo_alf, row?.grupo_nalf),
    geral: contagem(row?.geral_pop, row?.geral_alf, row?.geral_nalf),
    alfabetizadosPorSexo: {
      mulheres: toNumber(row?.mulheres_alf),
      homens: toNumber(row?.homens_alf),
    },
  };
};

// O card lista da maior taxa para a menor (pedido da equipe, 30/11/2026). O
// banco devolve em ordem alfabética e o sort é estável: em empate, fica o nome.
const porTaxaDecrescente = (a: TaxaEstado, b: TaxaEstado) => b.taxa - a.taxa;

// Taxa por estado na área (e no estado escolhido); o município não recorta:
// o card compara estados.
const loadEstados = async (
  query: SqlQuery,
  rows: string,
  filters: TerritorialFilters,
) => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: false,
  });
  const estados = await query<{
    sigla_uf: string;
    estado_uf: string;
    alf: NumericCell;
    pop: NumericCell;
  }>(
    `SELECT sigla_uf, estado_uf, SUM(grupo_alf) AS alf, SUM(grupo_pop) AS pop
     FROM ${rows} WHERE idade = 'Total' AND ${where.sql}
     GROUP BY sigla_uf, estado_uf HAVING SUM(grupo_pop) > 0
     ORDER BY estado_uf`,
    where.params,
  );

  return estados
    .map((row) => ({
      sigla: row.sigla_uf,
      nome: row.estado_uf,
      taxa: taxaAlfabetizacao(toNumber(row.alf), toNumber(row.pop)) ?? 0,
    }))
    .sort(porTaxaDecrescente);
};

type FaixaRow = Record<
  "homens_alf" | "homens_pop" | "mulheres_alf" | "mulheres_pop",
  NumericCell
> & { idade: string };

const loadFaixas = async (
  query: SqlQuery,
  rows: string,
  filters: TerritorialFilters,
) => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const faixas = await query<FaixaRow>(
    `SELECT idade, SUM(homens_alf) AS homens_alf, SUM(homens_pop) AS homens_pop,
       SUM(mulheres_alf) AS mulheres_alf, SUM(mulheres_pop) AS mulheres_pop
     FROM ${rows} WHERE idade <> 'Total' AND ${where.sql}
     GROUP BY idade`,
    where.params,
  );

  return ordenarFaixas(faixas);
};

/**
 * Taxas de homens e mulheres por faixa, na ordem do card (`ALFABETIZACAO_FAIXAS`).
 * Faixa sem linha ou sem população fica com `null`.
 *
 * @example ordenarFaixas([{ idade: "15 a 19 anos", homens_alf: 95, homens_pop: 100, mulheres_alf: 0, mulheres_pop: 0 }]).at(-1) // { faixa: "15 a 19 anos", homens: 95, mulheres: null }
 */
export const ordenarFaixas = (rows: FaixaRow[]): TaxaFaixa[] =>
  ALFABETIZACAO_FAIXAS.map((faixa) => {
    const row = rows.find((item) => item.idade === faixa);

    return {
      faixa,
      homens: row
        ? taxaAlfabetizacao(toNumber(row.homens_alf), toNumber(row.homens_pop))
        : null,
      mulheres: row
        ? taxaAlfabetizacao(
            toNumber(row.mulheres_alf),
            toNumber(row.mulheres_pop),
          )
        : null,
    };
  });

// PERF: o mapa recebe todos os municípios com a população do painel, sem
// recorte: os valores só mudam com o ano, e a malha não é refeita a cada filtro.
const loadMapa = async (query: SqlQuery, rows: string, ano: number) => {
  const municipios = await query<{
    cd_mun: string;
    nm_mun: string;
    sigla_uf: string;
    alf: NumericCell;
    pop: NumericCell;
  }>(
    `SELECT cd_mun, nm_mun, sigla_uf, grupo_alf AS alf, grupo_pop AS pop
     FROM ${rows}
     WHERE idade = 'Total' AND ano = $1 AND grupo_pop > 0`,
    [ano],
  );

  return municipios.map((row) => ({
    code: row.cd_mun,
    name: row.nm_mun,
    uf: row.sigla_uf,
    taxa: taxaAlfabetizacao(toNumber(row.alf), toNumber(row.pop)) ?? 0,
  }));
};

type SerieRow = Record<
  "grupo_pop" | "grupo_alf" | "grupo_nalf",
  NumericCell
> & {
  ano: number;
};

// Série histórica: todos os censos do recorte (área, estado e município),
// qualquer que seja o Ano escolhido.
const loadSerie = async (
  query: SqlQuery,
  rows: string,
  filters: TerritorialFilters,
): Promise<AlfabetizacaoCenso[]> => {
  const where = buildTerritorialWhere(filters, {
    byYear: false,
    byMunicipality: true,
  });
  const censos = await query<SerieRow>(
    `SELECT ano, SUM(grupo_pop) AS grupo_pop, SUM(grupo_alf) AS grupo_alf,
       SUM(grupo_nalf) AS grupo_nalf
     FROM ${rows} WHERE idade = 'Total' AND ${where.sql}
     GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return censos.map((row) => ({
    ano: Number(row.ano),
    contagem: contagem(row.grupo_pop, row.grupo_alf, row.grupo_nalf),
  }));
};

/**
 * Painel de alfabetização de uma população (quilombola ou indígena): totais,
 * comparação com a população total, taxa por estado, por faixa etária e sexo,
 * por município e, quando há mais de um censo, a série histórica.
 *
 * @example await loadAlfabetizacaoPanel(queryDataDb, ALFABETIZACAO_GRUPOS.quilombola, { ano: 2022, area: "nordeste" }) // { grupo: { populacao: 690459, alfabetizados: 541313, ... }, ... }
 */
export const loadAlfabetizacaoPanel = async (
  query: SqlQuery,
  grupo: AlfabetizacaoGrupo,
  requested: TerritorialFilters,
): Promise<AlfabetizacaoPanelData> => {
  const rows = alfabetizacaoRows(grupo);
  const selection = await resolveTerritorialSelection(
    query,
    municipiosSql(rows),
    requested,
  );
  const { filters } = selection;
  const [totais, estados, faixas, mapa, serie] = await Promise.all([
    loadTotais(query, rows, filters),
    loadEstados(query, rows, filters),
    loadFaixas(query, rows, filters),
    loadMapa(query, rows, filters.ano),
    temSerieHistorica(grupo) ? loadSerie(query, rows, filters) : [],
  ]);

  return { ...selection, ...totais, estados, faixas, mapa, serie };
};

const SEM_CONTAGEM: AlfabetizacaoContagem = {
  populacao: 0,
  alfabetizados: 0,
  naoAlfabetizados: 0,
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyAlfabetizacaoPanel(filters).estados // []
 */
export const emptyAlfabetizacaoPanel = (
  filters: TerritorialFilters,
): AlfabetizacaoPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  grupo: SEM_CONTAGEM,
  geral: SEM_CONTAGEM,
  alfabetizadosPorSexo: { mulheres: 0, homens: 0 },
  estados: [],
  faixas: [],
  mapa: [],
  serie: [],
});
