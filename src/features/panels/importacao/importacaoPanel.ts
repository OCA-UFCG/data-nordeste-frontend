import {
  anosComMes,
  doMes,
  loadGrupos,
  loadMunicipios,
  loadPaises,
  loadSerieAnual,
  loadSerieMensal,
  loadTotais,
  resolveSecao,
} from "@/features/panels/exportacao/comexQueries";
import type {
  ExportacaoAnoValor,
  ExportacaoMesValor,
  ExportacaoMunicipio,
  ExportacaoPais,
  ExportacaoSecaoOpcao,
  ExportacaoTotais,
} from "@/features/panels/exportacao/exportacaoPanel";
import {
  type ExportacaoGrupo,
  type ExportacaoValorMedio,
  topGrupos,
  valoresMedios,
} from "@/features/panels/exportacao/exportacaoRanking";
import { buildExportacaoWhere } from "@/features/panels/exportacao/exportacaoRows";
import type { ImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import {
  IMPORTACAO_MUNICIPIOS,
  IMPORTACAO_ROWS,
} from "@/features/panels/importacao/importacaoRows";
import { loadOptionalCard } from "@/features/panels/optionalCardQuery";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Quantas linhas cada ranking da aba "Por produto" mostra: as do protótipo
// (13 valores médios, 7 produtos). Países e seções da Geral vêm todos, em
// listas com rolagem ("Role a lista", texto do "i"). Os municípios eram 6 e
// deixavam uma lacuna no card ao lado do valor médio (item 11 da seção 19 do
// Doc de revisão dos painéis): são 13, as mesmas linhas do vizinho.
export const IMPORTACAO_LIMITES = {
  valorMedio: 13,
  municipios: 13,
  produtos: 7,
} as const;

// Valor médio (US$/kg) de um mês do ano escolhido.
export type ImportacaoMesMedio = { mes: number; valor: number };

// Um dos maiores importadores: o nome já com a UF ("Ipojuca (PE)").
export type ImportacaoMunicipioTop = {
  code: string;
  nome: string;
  fob: number;
};

export type ImportacaoGeral = {
  totais: ExportacaoTotais;

  // null: a consulta estourou o tempo (ver `MES_DE_CADA_ANO`).
  serieAnual: ExportacaoAnoValor[] | null;
  paises: ExportacaoPais[];
  secoes: ExportacaoGrupo[];
  municipios: ExportacaoMunicipio[];
};

export type ImportacaoProduto = {
  totais: ExportacaoTotais;
  serieValorMedio: ImportacaoMesMedio[];
  valorMedio: ExportacaoValorMedio[];
  maioresMunicipios: ImportacaoMunicipioTop[];
  produtosFob: ExportacaoGrupo[];
  produtosKg: ExportacaoGrupo[];
};

export type ImportacaoPanelData = Omit<TerritorialSelection, "filters"> & {
  filters: ImportacaoFilters;
  periodos: PeriodosMensais;
  secoes: ExportacaoSecaoOpcao[];
  geral: ImportacaoGeral;
  produto: ImportacaoProduto;
};

/**
 * Valor médio de cada mês: a soma do valor sobre a soma do peso (a regra do
 * valor médio por produto). Mês sem peso fica de fora.
 *
 * @example valorMedioMensal([{ mes: 1, fob: 640, kg: 1000 }]) // [{ mes: 1, valor: 0.64 }]
 */
export const valorMedioMensal = (
  meses: readonly ExportacaoMesValor[],
): ImportacaoMesMedio[] =>
  meses
    .filter((mes) => mes.kg > 0)
    .map(({ mes, fob, kg }) => ({ mes, valor: fob / kg }));

/**
 * Nomes de produto com a primeira letra maiúscula: a SECEX os grava em
 * minúsculas (item 21 da seção 19 do Doc de revisão dos painéis).
 *
 * @example comMaiuscula([{ nome: "óleos brutos", fob: 1, kg: 1 }])[0].nome // "Óleos brutos"
 */
export const comMaiuscula = (grupos: readonly ExportacaoGrupo[]) =>
  grupos.map((grupo) => ({
    ...grupo,
    nome: grupo.nome.charAt(0).toUpperCase() + grupo.nome.slice(1),
  }));

// Os maiores municípios do recorte (com a seção), com o nome da
// `impexp_completa` (`carac_mun.novos_nomes` antes do nome da SECEX).
const loadMaioresMunicipios = async (
  query: SqlQuery,
  filters: ImportacaoFilters,
  secao?: string,
): Promise<ImportacaoMunicipioTop[]> => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const result = await query<{
    cd_mun: string;
    nome: string;
    fob: NumericCell;
  }>(
    `SELECT x.cd_mun,
       COALESCE(nn.nm_mun::text, mu.no_mun_min) || ' (' || x.sigla_uf || ')' AS nome,
       x.fob
     FROM (SELECT cd_mun, sigla_uf, SUM(fob) AS fob FROM ${IMPORTACAO_ROWS}
       WHERE ${where.sql} GROUP BY cd_mun, sigla_uf HAVING SUM(fob) > 0
       ORDER BY fob DESC, cd_mun LIMIT ${IMPORTACAO_LIMITES.municipios}) x
     JOIN eco_comercio_exterior.municipios mu ON mu.co_mun = x.cd_mun
     LEFT JOIN carac_mun.novos_nomes nn ON btrim(nn.cd_mun::text) = x.cd_mun
     ORDER BY x.fob DESC, nome`,
    where.params,
  );

  return result.map((row) => ({
    code: row.cd_mun,
    nome: row.nome,
    fob: toNumber(row.fob),
  }));
};

// A série anual lê o mesmo mês em todos os anos e, a frio, pode passar do
// tempo (ver `MES_DE_CADA_ANO`): só o card dela fica com o erro.
const semDerrubarOPainel = <Result>(card: string, load: Promise<Result>) =>
  loadOptionalCard("importacao", card, load);

const loadGeral = async (
  query: SqlQuery,
  filters: ImportacaoFilters,
  anos: number[],
): Promise<ImportacaoGeral> => {
  const rows = IMPORTACAO_ROWS;
  const [totais, serieAnual, paises, secoes, municipios] = await Promise.all([
    loadTotais(query, rows, filters),
    semDerrubarOPainel(
      "serieAnual",
      loadSerieAnual(query, rows, filters, anos),
    ),
    loadPaises(query, rows, filters),
    loadGrupos(query, rows, filters, "secao"),
    loadMunicipios(query, rows, filters),
  ]);

  return {
    totais,
    serieAnual,
    paises,
    secoes: topGrupos(secoes, "fob", secoes.length),
    municipios,
  };
};

const loadProduto = async (
  query: SqlQuery,
  filters: ImportacaoFilters,
  geral: Promise<ImportacaoGeral>,
): Promise<ImportacaoProduto> => {
  const { secao } = filters;
  const rows = IMPORTACAO_ROWS;
  const [totais, meses, produtos, maioresMunicipios] = await Promise.all([
    secao
      ? loadTotais(query, rows, filters, secao)
      : geral.then((g) => g.totais),
    loadSerieMensal(query, rows, filters),
    loadGrupos(query, rows, filters, "produto", secao).then(comMaiuscula),
    loadMaioresMunicipios(query, filters, secao),
  ]);

  return {
    totais,
    serieValorMedio: valorMedioMensal(meses),
    valorMedio: valoresMedios(produtos, IMPORTACAO_LIMITES.valorMedio),
    maioresMunicipios,
    produtosFob: topGrupos(produtos, "fob", IMPORTACAO_LIMITES.produtos),
    produtosKg: topGrupos(produtos, "kg", IMPORTACAO_LIMITES.produtos),
  };
};

/**
 * Painel de importação: as duas abas de uma vez (trocar de aba não consulta
 * o banco, como na exportação). A Geral ignora a seção; o mapa traz a área
 * da Sudene inteira.
 *
 * @example await loadImportacaoPanel(queryDataDb, filters, periodos, secoes) // { geral: { totais: { fob: …, kg: … }, ... }, produto: { ... } }
 */
export const loadImportacaoPanel = async (
  query: SqlQuery,
  requested: ImportacaoFilters,
  periodos: PeriodosMensais,
  secoes: ExportacaoSecaoOpcao[],
): Promise<ImportacaoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    IMPORTACAO_MUNICIPIOS,
    requested,
  );
  const secaoNome = resolveSecao(requested, secoes);
  const filters: ImportacaoFilters = {
    ...requested,
    ...selection.filters,
    secao: secaoNome ? requested.secao : undefined,
  };
  const comNome = { ...filters, secao: secaoNome };
  const anos = anosComMes(periodos, filters.mes);
  const geral = loadGeral(query, { ...comNome, secao: undefined }, anos);
  const [geralData, produto] = await Promise.all([
    geral,
    loadProduto(query, comNome, geral),
  ]);

  return { ...selection, filters, periodos, secoes, geral: geralData, produto };
};

const ZERO: ExportacaoTotais = { fob: 0, kg: 0 };

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyImportacaoPanel(filters, periodos).geral.paises // []
 */
export const emptyImportacaoPanel = (
  filters: ImportacaoFilters,
  periodos: PeriodosMensais,
): ImportacaoPanelData => ({
  filters,
  periodos,
  secoes: [],
  ufs: [],
  municipios: [],
  geral: {
    totais: ZERO,
    serieAnual: [],
    paises: [],
    secoes: [],
    municipios: [],
  },
  produto: {
    totais: ZERO,
    serieValorMedio: [],
    valorMedio: [],
    maioresMunicipios: [],
    produtosFob: [],
    produtosKg: [],
  },
});
