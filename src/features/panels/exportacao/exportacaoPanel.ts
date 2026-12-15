import {
  anosComMes,
  doMes,
  loadGrupos,
  loadMunicipios,
  loadPaises,
  loadSerieAnual,
  loadSerieMensal,
  loadTotais,
  MES_DE_CADA_ANO,
  resolveSecao,
} from "@/features/panels/exportacao/comexQueries";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import {
  type ExportacaoFatiaEstado,
  type ExportacaoGrupo,
  type ExportacaoValorMedio,
  fatiasDeMercado,
  topGrupos,
  valoresMedios,
} from "@/features/panels/exportacao/exportacaoRanking";
import {
  buildExportacaoWhere,
  EXPORTACAO_MUNICIPIOS,
  EXPORTACAO_ROWS,
} from "@/features/panels/exportacao/exportacaoRows";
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

// Quantas linhas cada ranking mostra: as do Figma (seis seções, quinze
// valores médios, dez destinos). Os produtos vêm todos, para as listas com
// rolagem da aba Produto (feedback dos painéis, 12/2026).
export const EXPORTACAO_LIMITES = {
  secoes: 6,
  produtos: Number.POSITIVE_INFINITY,
  valorMedio: 15,
  destinos: 10,
} as const;

export type ExportacaoTotais = { fob: number; kg: number };

export type ExportacaoSecaoOpcao = { codigo: string; nome: string };

export type ExportacaoAnoValor = { ano: number; fob: number };

// `kg`: o peso do mês, para o valor médio (US$/kg) da importação.
export type ExportacaoMesValor = { mes: number; fob: number; kg: number };

// `iso`: código numérico ISO 3166 (o da malha do mapa-múndi); null quando a
// SECEX não o tem (ex.: "Provisão de Navios e Aeronaves").
export type ExportacaoPais = { nome: string; iso: string | null; fob: number };

export type ExportacaoEstado = { sigla: string; nome: string; fob: number };

export type ExportacaoMunicipio = { code: string; uf: string; fob: number };

export type ExportacaoGeral = {
  totais: ExportacaoTotais;

  // null: a consulta estourou o tempo (ver `semDerrubarOPainel`).
  serieAnual: ExportacaoAnoValor[] | null;
  paises: ExportacaoPais[];
  estados: ExportacaoEstado[];
  secoesFob: ExportacaoGrupo[];
  secoesKg: ExportacaoGrupo[];
};

export type ExportacaoProduto = {
  totais: ExportacaoTotais;
  serieMensal: ExportacaoMesValor[];
  valorMedio: ExportacaoValorMedio[];
  produtosFob: ExportacaoGrupo[];
  produtosKg: ExportacaoGrupo[];
};

export type ExportacaoMercado = {
  municipios: ExportacaoMunicipio[];

  // null: a consulta estourou o tempo (ver `semDerrubarOPainel`).
  fatias: ExportacaoFatiaEstado[] | null;
  anosFatia: number[];
  destinos: ExportacaoPais[];
};

export type ExportacaoPanelData = Omit<TerritorialSelection, "filters"> & {
  filters: ExportacaoFilters;
  periodos: PeriodosMensais;
  secoes: ExportacaoSecaoOpcao[];
  geral: ExportacaoGeral;
  produto: ExportacaoProduto;
  mercado: ExportacaoMercado;
};

// Estados da área (e da UF escolhida). O município não recorta: o card
// compara estados.
const loadEstados = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
): Promise<ExportacaoEstado[]> => {
  const where = buildExportacaoWhere(filters, {
    ...doMes(),
    byMunicipality: false,
  });
  const rows = await query<{
    sigla_uf: string;
    estado_uf: string;
    fob: NumericCell;
  }>(
    `SELECT sigla_uf, estado_uf, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY sigla_uf, estado_uf
     HAVING SUM(fob) > 0 ORDER BY fob DESC, estado_uf`,
    where.params,
  );

  return rows.map((row) => ({
    sigla: row.sigla_uf,
    nome: row.estado_uf,
    fob: toNumber(row.fob),
  }));
};

// Estado × ano no mês escolhido, na área inteira (a fatia compara estados:
// UF e município não recortam).
const loadFatias = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: readonly number[],
) => {
  const where = buildExportacaoWhere(filters, {
    periodo: { kind: "mesDeCadaAno", anos },
    secao: filters.secao,
    byUf: false,
    byMunicipality: false,
  });
  const rows = await query<{
    sigla_uf: string;
    estado_uf: string;
    ano: NumericCell;
    fob: NumericCell;
  }>(
    `SELECT sigla_uf, estado_uf, ano, SUM(fob) AS fob FROM ${EXPORTACAO_ROWS}
     WHERE ${where.sql} GROUP BY sigla_uf, estado_uf, ano`,
    where.params,
    MES_DE_CADA_ANO,
  );

  return fatiasDeMercado(
    rows.map((row) => ({
      sigla: row.sigla_uf,
      nome: row.estado_uf,
      ano: toNumber(row.ano),
      fob: toNumber(row.fob),
    })),
    anos,
  );
};

// Rede de segurança das consultas de `MES_DE_CADA_ANO`: se nem os 40 s
// bastarem, só o card fica com erro e "Tentar de novo"; a consulta cancelada
// já deixou boa parte das páginas no cache do Postgres.
const semDerrubarOPainel = <Result>(card: string, load: Promise<Result>) =>
  loadOptionalCard("exportacao", card, load);

const loadGeral = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: number[],
): Promise<ExportacaoGeral> => {
  const [totais, serieAnual, paises, estados, secoes] = await Promise.all([
    loadTotais(query, EXPORTACAO_ROWS, filters),
    semDerrubarOPainel(
      "serieAnual",
      loadSerieAnual(query, EXPORTACAO_ROWS, filters, anos),
    ),
    loadPaises(query, EXPORTACAO_ROWS, filters),
    loadEstados(query, filters),
    loadGrupos(query, EXPORTACAO_ROWS, filters, "secao"),
  ]);

  return {
    totais,
    serieAnual,
    paises,
    estados,
    secoesFob: topGrupos(secoes, "fob", EXPORTACAO_LIMITES.secoes),
    secoesKg: topGrupos(secoes, "kg", EXPORTACAO_LIMITES.secoes),
  };
};

const loadProduto = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  geral: Promise<ExportacaoGeral>,
): Promise<ExportacaoProduto> => {
  const { secao } = filters;
  const [totais, serieMensal, produtos] = await Promise.all([
    secao
      ? loadTotais(query, EXPORTACAO_ROWS, filters, secao)
      : geral.then((g) => g.totais),
    loadSerieMensal(query, EXPORTACAO_ROWS, filters),
    loadGrupos(query, EXPORTACAO_ROWS, filters, "produto", secao, {
      nomesCorrigidos: true,
    }),
  ]);

  return {
    totais,
    serieMensal,
    valorMedio: valoresMedios(produtos, EXPORTACAO_LIMITES.valorMedio),
    produtosFob: topGrupos(produtos, "fob", EXPORTACAO_LIMITES.produtos),
    produtosKg: topGrupos(produtos, "kg", EXPORTACAO_LIMITES.produtos),
  };
};

const loadMercado = async (
  query: SqlQuery,
  filters: ExportacaoFilters,
  anos: number[],
  geral: Promise<ExportacaoGeral>,
): Promise<ExportacaoMercado> => {
  const { secao } = filters;
  const [municipios, fatias, paises] = await Promise.all([
    loadMunicipios(query, EXPORTACAO_ROWS, filters),
    semDerrubarOPainel("fatia", loadFatias(query, filters, anos)),
    secao
      ? loadPaises(query, EXPORTACAO_ROWS, filters, secao)
      : geral.then((g) => g.paises),
  ]);

  return {
    municipios,
    fatias,
    anosFatia: anos,
    destinos: paises.slice(0, EXPORTACAO_LIMITES.destinos),
  };
};

/**
 * Painel de exportação: as três abas de uma vez (trocar de aba não consulta o
 * banco, como no IDH). A Geral ignora a seção, como no Power BI.
 *
 * @example await loadExportacaoPanel(queryDataDb, filters, periodos, secoes) // { geral: { totais: { fob: 3_010_264_161, kg: 4_747_076_700 }, ... }, ... }
 */
export const loadExportacaoPanel = async (
  query: SqlQuery,
  requested: ExportacaoFilters,
  periodos: PeriodosMensais,
  secoes: ExportacaoSecaoOpcao[],
): Promise<ExportacaoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    EXPORTACAO_MUNICIPIOS,
    requested,
  );
  const secaoNome = resolveSecao(requested, secoes);
  const filters: ExportacaoFilters = {
    ...requested,
    ...selection.filters,
    secao: secaoNome ? requested.secao : undefined,
  };
  const comNome = { ...filters, secao: secaoNome };
  const anos = anosComMes(periodos, filters.mes);
  const geral = loadGeral(query, { ...comNome, secao: undefined }, anos);
  const [geralData, produto, mercado] = await Promise.all([
    geral,
    loadProduto(query, comNome, geral),
    loadMercado(query, comNome, anos, geral),
  ]);

  return {
    ...selection,
    filters,
    periodos,
    secoes,
    geral: geralData,
    produto,
    mercado,
  };
};

const ZERO: ExportacaoTotais = { fob: 0, kg: 0 };

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyExportacaoPanel(filters, periodos).geral.paises // []
 */
export const emptyExportacaoPanel = (
  filters: ExportacaoFilters,
  periodos: PeriodosMensais,
): ExportacaoPanelData => ({
  filters,
  periodos,
  secoes: [],
  ufs: [],
  municipios: [],
  geral: {
    totais: ZERO,
    serieAnual: [],
    paises: [],
    estados: [],
    secoesFob: [],
    secoesKg: [],
  },
  produto: {
    totais: ZERO,
    serieMensal: [],
    valorMedio: [],
    produtosFob: [],
    produtosKg: [],
  },
  mercado: { municipios: [], fatias: [], anosFatia: [], destinos: [] },
});
