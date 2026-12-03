import { PIB_VIEW } from "@/features/panels/pib/pibView";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import {
  buildTerritorialWhere,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// VAB do recorte em R$ mil, como nas colunas da view.
export type PibVabSetores = {
  agropecuaria: number;
  industria: number;
  servicos: number;
  admPublica: number;
};

// Composição setorial do "Veja análise": o ano do VAB (o do filtro, ou o
// último publicado), o VAB por setor e as até três atividades de maior VAB.
export type PibComposicao = {
  ano: number;
  vab: PibVabSetores;
  atividades: string[];
};

type VabRow = Record<
  "vab_agropecuaria" | "vab_industria" | "vab_servicos" | "vab_adm_publica",
  NumericCell
>;

const whereFor = (filters: TerritorialFilters) =>
  buildTerritorialWhere(filters, { byYear: true, byMunicipality: true });

const loadVabSetores = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<PibVabSetores | null> => {
  const where = whereFor(filters);
  const [row] = await query<VabRow>(
    `SELECT SUM(vab_agropecuaria) AS vab_agropecuaria,
       SUM(vab_industria) AS vab_industria, SUM(vab_servicos) AS vab_servicos,
       SUM(vab_adm_publica) AS vab_adm_publica
     FROM ${PIB_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  if (!row || row.vab_servicos === null) return null;

  return {
    agropecuaria: toNumber(row.vab_agropecuaria),
    industria: toNumber(row.vab_industria),
    servicos: toNumber(row.vab_servicos),
    admPublica: toNumber(row.vab_adm_publica),
  };
};

type AtividadesRow = {
  maior: string | null;
  segundo: string | null;
  terceiro: string | null;
};

// Um município: as três colunas da view, como no modelo do time de dados.
const loadAtividadesDoMunicipio = async (
  query: SqlQuery,
  filters: TerritorialFilters,
) => {
  const where = whereFor(filters);
  const [row] = await query<AtividadesRow>(
    `SELECT atividade_maior_vab AS maior, atividade_segundo_vab AS segundo,
       atividade_terceiro_vab AS terceiro
     FROM ${PIB_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  return row ? [row.maior, row.segundo, row.terceiro] : [];
};

// INTENTIONAL: a view só ordena as atividades dentro de cada município. Num
// recorte maior, vale a ordem do card de atividades do painel: a soma do VAB
// da atividade principal de cada município (NE 2021: Demais serviços,
// Administração pública, Indústrias de transformação). Mudança registrada em
// ~/oca/vejaanalise_mudancas.md.
const loadAtividadesDoRecorte = async (
  query: SqlQuery,
  filters: TerritorialFilters,
) => {
  const where = whereFor(filters);
  const rows = await query<{ atividade: string }>(
    `SELECT atividade_maior_vab AS atividade
     FROM ${PIB_VIEW}
     WHERE ${where.sql} AND atividade_maior_vab IS NOT NULL
     GROUP BY atividade_maior_vab
     ORDER BY SUM(vab_setor_maior) DESC, atividade_maior_vab LIMIT 3`,
    where.params,
  );

  return rows.map((row) => row.atividade);
};

const loadAtividades = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<string[]> => {
  const atividades =
    filters.mun?.length === 1
      ? await loadAtividadesDoMunicipio(query, filters)
      : await loadAtividadesDoRecorte(query, filters);

  return atividades.filter((item): item is string => Boolean(item));
};

/**
 * Composição setorial do texto "Veja análise": o VAB por setor e as
 * atividades de maior VAB no ano do filtro, ou no último ano com VAB quando o
 * IBGE ainda não publicou o do filtro. Null sem VAB no banco ou no recorte.
 *
 * @example await loadPibComposicao(queryDataDb, { ano: 2023, area: "nordeste" }, 2021) // { ano: 2021, … }
 */
export const loadPibComposicao = async (
  query: SqlQuery,
  filters: TerritorialFilters,
  vabLastYear: number | null,
): Promise<PibComposicao | null> => {
  if (vabLastYear === null) return null;
  const ano = Math.min(filters.ano, vabLastYear);
  const doAno = { ...filters, ano };
  const [vab, atividades] = await Promise.all([
    loadVabSetores(query, doAno),
    loadAtividades(query, doAno),
  ]);

  return vab ? { ano, vab, atividades } : null;
};
