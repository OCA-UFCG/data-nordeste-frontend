import {
  IMUNIZACAO_MUNICIPIOS,
  IMUNIZACAO_ROWS,
} from "@/features/panels/imunizacao/imunizacaoRows";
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

// Os públicos-alvo etários do calendário, na ordem das colunas do Figma.
export const IMUNIZACAO_PUBLICOS = [
  "Ao nascer",
  "Menores de 1 ano de idade",
  "1 ano de idade",
  "Multifaixa etária",
] as const;

// Doses aplicadas e público-alvo somados (todas as vacinas do recorte).
export type ImunizacaoContagem = { doses: number; publico: number };

export type DosesPublico = ImunizacaoContagem & { publicoAlvo: string };

// `meta`: a meta de cobertura do Ministério da Saúde, em %; nula no banco
// para algumas vacinas (Hepatite B ≤ 1 e ≤ 2 dias, INC-5).
export type CoberturaVacina = {
  vacina: string;
  cobertura: number;
  meta: number | null;
};

export type CoberturaMunicipio = {
  code: string;
  name: string;
  uf: string;
  cobertura: number;
};

export type CoberturaEstado = {
  sigla: string;
  nome: string;
  cobertura: number;
};

export type ImunizacaoPanelData = TerritorialSelection & {
  totais: ImunizacaoContagem;
  publicos: DosesPublico[];
  vacinas: CoberturaVacina[];
  mapa: CoberturaMunicipio[];
  estados: CoberturaEstado[];
};

/**
 * Cobertura vacinal em %: doses aplicadas ÷ público-alvo. Somas de vários
 * municípios ou vacinas dividem as somas (a cobertura agregada), nunca a média
 * das coberturas. Sem público-alvo, não há cobertura.
 *
 * @example coberturaVacinal(93_560, 100_000, 2) // 93.56
 */
export const coberturaVacinal = (
  doses: number,
  publico: number,
  casas = 1,
): number | null => {
  if (publico <= 0) return null;
  const fator = 10 ** casas;

  return Math.round((100 * fator * doses) / publico) / fator;
};

type ContagemRow = { doses: NumericCell; publico: NumericCell };

const contagem = (row?: ContagemRow): ImunizacaoContagem => ({
  doses: toNumber(row?.doses ?? null),
  publico: toNumber(row?.publico ?? null),
});

const whereRecorte = (filters: TerritorialFilters) =>
  buildTerritorialWhere(filters, { byYear: true, byMunicipality: true });

const loadTotais = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereRecorte(filters);
  const [row] = await query<ContagemRow>(
    `SELECT SUM(doses) AS doses, SUM(publico) AS publico
     FROM ${IMUNIZACAO_ROWS} WHERE ${where.sql}`,
    where.params,
  );

  return contagem(row);
};

type PublicoRow = ContagemRow & { publico_alvo: string };

/**
 * Doses e meta de cada público-alvo etário, na ordem do Figma. Público sem
 * linha no recorte fica com zero (a coluna aparece vazia).
 *
 * @example ordenarPublicos([{ publico_alvo: "1 ano de idade", doses: 10, publico: 12 }])[2] // { publicoAlvo: "1 ano de idade", doses: 10, publico: 12 }
 */
export const ordenarPublicos = (rows: PublicoRow[]): DosesPublico[] =>
  IMUNIZACAO_PUBLICOS.map((publicoAlvo) => ({
    publicoAlvo,
    ...contagem(rows.find((row) => row.publico_alvo === publicoAlvo)),
  }));

const loadPublicos = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereRecorte(filters);
  const rows = await query<PublicoRow>(
    `SELECT publico_alvo, SUM(doses) AS doses, SUM(publico) AS publico
     FROM ${IMUNIZACAO_ROWS} WHERE ${where.sql} GROUP BY publico_alvo`,
    where.params,
  );

  return ordenarPublicos(rows);
};

type VacinaRow = ContagemRow & { vacina: string; meta: NumericCell };

/**
 * Cobertura de cada vacina, da maior para a menor (como no Figma), com duas
 * casas. Vacina sem público-alvo no recorte sai da lista.
 *
 * @example coberturasPorVacina([{ vacina: "BCG", doses: 10286, publico: 10000, meta: 90 }]) // [{ vacina: "BCG", cobertura: 102.86, meta: 90 }]
 */
export const coberturasPorVacina = (rows: VacinaRow[]): CoberturaVacina[] =>
  rows
    .flatMap((row) => {
      const cobertura = coberturaVacinal(
        toNumber(row.doses),
        toNumber(row.publico),
        2,
      );
      const meta = row.meta === null ? null : Number(row.meta);

      return cobertura === null
        ? []
        : [{ vacina: row.vacina, cobertura, meta }];
    })
    .sort((a, b) => b.cobertura - a.cobertura);

const loadVacinas = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = whereRecorte(filters);
  const rows = await query<VacinaRow>(
    `SELECT vacina, SUM(doses) AS doses, SUM(publico) AS publico,
       MAX(meta_cobertura) AS meta
     FROM ${IMUNIZACAO_ROWS} WHERE ${where.sql} GROUP BY vacina`,
    where.params,
  );

  return coberturasPorVacina(rows);
};

// PERF: o mapa recebe todos os municípios do ano, sem recorte: os valores só
// mudam com o ano, e a malha não é refeita a cada filtro.
const loadMapa = async (
  query: SqlQuery,
  ano: number,
): Promise<CoberturaMunicipio[]> => {
  const rows = await query<
    ContagemRow & { cd_mun: string; nm_mun: string; sigla_uf: string }
  >(
    `SELECT cd_mun, nm_mun, sigla_uf, SUM(doses) AS doses, SUM(publico) AS publico
     FROM ${IMUNIZACAO_ROWS} WHERE ano = $1
     GROUP BY cd_mun, nm_mun, sigla_uf HAVING SUM(publico) > 0`,
    [ano],
  );

  return rows.map((row) => ({
    code: row.cd_mun,
    name: row.nm_mun,
    uf: row.sigla_uf,
    cobertura:
      coberturaVacinal(toNumber(row.doses), toNumber(row.publico)) ?? 0,
  }));
};

// Cobertura de cada estado da área: o hover do mapa no nível de estado e o
// "Veja mais". O município não recorta: compara estados.
const loadEstados = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<CoberturaEstado[]> => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: false,
  });
  const rows = await query<
    ContagemRow & { sigla_uf: string; estado_uf: string }
  >(
    `SELECT sigla_uf, estado_uf, SUM(doses) AS doses, SUM(publico) AS publico
     FROM ${IMUNIZACAO_ROWS} WHERE ${where.sql}
     GROUP BY sigla_uf, estado_uf HAVING SUM(publico) > 0
     ORDER BY estado_uf`,
    where.params,
  );

  return rows.map((row) => ({
    sigla: row.sigla_uf,
    nome: row.estado_uf,
    cobertura:
      coberturaVacinal(toNumber(row.doses), toNumber(row.publico)) ?? 0,
  }));
};

/**
 * Painel de imunização: doses e público-alvo do recorte, por público-alvo
 * etário, por vacina, por município (mapa) e por estado.
 *
 * @example await loadImunizacaoPanel(queryDataDb, { ano: 2025, area: "nordeste" }) // { totais: { doses: 18_600_000, publico: 24_400_000 }, ... }
 */
export const loadImunizacaoPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<ImunizacaoPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    IMUNIZACAO_MUNICIPIOS,
    requested,
  );
  const { filters } = selection;
  const [totais, publicos, vacinas, mapa, estados] = await Promise.all([
    loadTotais(query, filters),
    loadPublicos(query, filters),
    loadVacinas(query, filters),
    loadMapa(query, filters.ano),
    loadEstados(query, filters),
  ]);

  return { ...selection, totais, publicos, vacinas, mapa, estados };
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyImunizacaoPanel(filters).vacinas // []
 */
export const emptyImunizacaoPanel = (
  filters: TerritorialFilters,
): ImunizacaoPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  totais: { doses: 0, publico: 0 },
  publicos: [],
  vacinas: [],
  mapa: [],
  estados: [],
});
