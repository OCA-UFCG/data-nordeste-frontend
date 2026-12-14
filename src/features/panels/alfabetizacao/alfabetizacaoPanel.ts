import {
  alfabetizacaoRows,
  temSerieHistorica,
  type AlfabetizacaoGrupo,
  type FaixaEtaria,
} from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import {
  defaultTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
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

export type AlfabetizacaoContagem = {
  populacao: number;
  alfabetizados: number;
  naoAlfabetizados: number;
};

// Alfabetizados de 15 anos ou mais da população do painel, por sexo.
export type AlfabetizadosPorSexo = { mulheres: number; homens: number };

// Pessoas de 15 anos ou mais da população do painel num recorte: as
// alfabetizadas e o total de referência da taxa (tooltips dos cards).
export type PessoasAlfabetizacao = { alfabetizados: number; populacao: number };

// `taxa` com uma casa (cards e textos); `taxaMapa` com as casas do mapa.
export type TaxaEstado = PessoasAlfabetizacao & {
  sigla: string;
  nome: string;
  taxa: number;
  taxaMapa: number;
};

export type TaxaFaixa = {
  faixa: string;
  homens: number | null;
  mulheres: number | null;
  pessoas: Record<"homens" | "mulheres", PessoasAlfabetizacao>;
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
  referenciaEstadual?: { filters: TerritorialFilters; estados: TaxaEstado[] };
  faixas: TaxaFaixa[];
  mapa: TaxaMunicipio[];
  serie: AlfabetizacaoCenso[];
};

/**
 * Taxa de alfabetização em %, com `casas` decimais (uma por padrão, a precisão
 * que o painel mostra). Sem população, não há taxa.
 *
 * @example taxaAlfabetizacao(541_313, 690_459) // 78.4
 * @example taxaAlfabetizacao(6_504, 10_000, 2) // 65.04
 */
export const taxaAlfabetizacao = (
  alfabetizados: number,
  populacao: number,
  casas = 1,
): number | null => {
  if (populacao <= 0) return null;

  const escala = 10 ** casas;

  return Math.round((100 * escala * alfabetizados) / populacao) / escala;
};

// IMPORTANT: o mapa classifica com duas casas, a precisão do QGIS do Drive.
// Com uma casa, 65,04% virava 65,0 e mudava de classe (Quiterianópolis-CE,
// Banzaê-BA e Itaparica-BA no indígena; 4 municípios no quilombola, 2022).
// O tooltip do mapa também mostra duas casas, para o valor não contradizer a
// classe ("65,04%" em "65,01% a 80%", e não "65,0%").
const CASAS_DO_MAPA = 2;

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

// Taxa por estado na área e no ano. Estado e município não recortam: o card
// compara os estados da área e fica parado ao filtrar (feedback dos painéis,
// 12/2026); o tooltip do mapa também lê daqui a taxa de cada estado.
const loadEstados = async (
  query: SqlQuery,
  rows: string,
  { ano, area }: TerritorialFilters,
) => {
  const where = buildTerritorialWhere(
    { ano, area },
    { byYear: true, byMunicipality: false },
  );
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
      alfabetizados: toNumber(row.alf),
      populacao: toNumber(row.pop),
      taxa: taxaAlfabetizacao(toNumber(row.alf), toNumber(row.pop)) ?? 0,
      taxaMapa:
        taxaAlfabetizacao(
          toNumber(row.alf),
          toNumber(row.pop),
          CASAS_DO_MAPA,
        ) ?? 0,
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
  faixasDoCard: readonly FaixaEtaria[],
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

  return ordenarFaixas(faixas, faixasDoCard);
};

const somaFaixas = (rows: FaixaRow[], idades: readonly string[]) => {
  const linhas = rows.filter((row) => idades.includes(row.idade));
  const soma = (coluna: Exclude<keyof FaixaRow, "idade">) =>
    linhas.reduce((total, row) => total + toNumber(row[coluna]), 0);

  const pessoas = {
    homens: {
      alfabetizados: soma("homens_alf"),
      populacao: soma("homens_pop"),
    },
    mulheres: {
      alfabetizados: soma("mulheres_alf"),
      populacao: soma("mulheres_pop"),
    },
  };

  return linhas.length === 0
    ? null
    : {
        homens: taxaAlfabetizacao(
          pessoas.homens.alfabetizados,
          pessoas.homens.populacao,
        ),
        mulheres: taxaAlfabetizacao(
          pessoas.mulheres.alfabetizados,
          pessoas.mulheres.populacao,
        ),
        pessoas,
      };
};

const SEM_PESSOAS = { alfabetizados: 0, populacao: 0 };

/**
 * Taxas de homens e mulheres por barra do card, na ordem de `faixas`. Uma
 * barra que junta faixas do banco soma as contagens antes da taxa. Barra sem
 * linha ou sem população fica com `null`.
 *
 * @example ordenarFaixas([{ idade: "15 a 19 anos", homens_alf: 95, homens_pop: 100, mulheres_alf: 0, mulheres_pop: 0 }], QUILOMBOLA.faixas).at(-1) // { faixa: "15 a 19 anos", homens: 95, mulheres: null }
 */
export const ordenarFaixas = (
  rows: FaixaRow[],
  faixas: readonly FaixaEtaria[],
): TaxaFaixa[] =>
  faixas.map(({ faixa, idades }) => ({
    faixa,
    ...(somaFaixas(rows, idades) ?? {
      homens: null,
      mulheres: null,
      pessoas: { homens: SEM_PESSOAS, mulheres: SEM_PESSOAS },
    }),
  }));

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
    taxa:
      taxaAlfabetizacao(toNumber(row.alf), toNumber(row.pop), CASAS_DO_MAPA) ??
      0,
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

  // O mapa continua usando as taxas da área escolhida. Só o gráfico quilombola é fixo.
  const defaults = defaultTerritorialFilters(grupo.years);
  const reference = grupo.id === "quilombola" && filters.area !== defaults.area;
  const [totais, estados, faixas, mapa, serie, fixos] = await Promise.all([
    loadTotais(query, rows, filters),
    loadEstados(query, rows, filters),
    loadFaixas(query, rows, filters, grupo.faixas),
    loadMapa(query, rows, filters.ano),
    temSerieHistorica(grupo) ? loadSerie(query, rows, filters) : [],
    reference ? loadEstados(query, rows, defaults) : undefined,
  ]);

  const referenciaEstadual =
    grupo.id === "quilombola"
      ? { filters: defaults, estados: fixos ?? estados }
      : undefined;

  return {
    ...selection,
    ...totais,
    estados,
    faixas,
    mapa,
    serie,
    referenciaEstadual,
  };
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
