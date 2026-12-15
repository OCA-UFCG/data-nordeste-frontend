import type { GeodataJsonReader } from "@/features/geodata/geodataFile";
import {
  type NumericCell,
  type SqlQuery,
  toNullableNumber,
} from "@/features/panels/territorialSql";
import {
  buildUcContorno,
  type UcContorno,
  ucContornoSegments,
} from "@/features/panels/conservacao/conservacaoUnidadeContorno";

// Edição do Cadastro Nacional de Unidades de Conservação carregada em
// `meio_ucs.vw_ucs`, curta, para as legendas ("· CNUC dez/2026") e as imagens
// baixadas. O banco não guarda a edição: as tabelas do CNUC foram baixadas em
// dezembro de 2026, segundo o time de dados. Mude junto com
// `CONSERVACAO_CREDIT` (`conservacaoTexts.ts`) a cada nova carga.
export const UC_CNUC_EDICAO = "dez/2026";

// Censo Demográfico da população residente nas UCs (IBGE).
export const UC_CENSO_ANO = 2022;

export type UcOpcao = { cdCnuc: string; nome: string };

export type UcUnidade = {
  cdCnuc: string;
  nome: string;
  ano: string;
  grupo: string;
  categoria: string;
  esfera: string;
  biomas: string;
  areaHa: number;
  popTotal: number | null;
  popIndigena: number | null;
  popQuilombola: number | null;
  ppgiri: string;
  planoManejo: string;
  atoLegal: string;
  conselhoGestor: string;
};

export type UcFilters = { uc: string };

export type ConservacaoUnidadePanelData = {
  filters: UcFilters;
  opcoes: UcOpcao[];
  unidade: UcUnidade | null;

  // Enquadramento do mapa "Delimitação territorial"; null sem o arquivo da UC
  // (fora do gamma e do beta) ou se a leitura falhar.
  contorno: UcContorno | null;
};

// IMPORTANT: a view tem uma linha por município × UC, e área e população são
// da UC, repetidas em cada município (a APA Aldeia-Beberibe aparece 8 vezes).
// `DISTINCT ON (cd_cnuc)` pega uma linha só; somar multiplicaria os números.
const OPCOES_SQL = `SELECT DISTINCT ON (cd_cnuc) cd_cnuc, nm_uc
  FROM meio_ucs.vw_ucs WHERE cd_cnuc IS NOT NULL ORDER BY cd_cnuc`;

const UNIDADE_SQL = `SELECT DISTINCT ON (cd_cnuc) cd_cnuc, nm_uc, ano_uc,
    grupo_manejo, cat_manejo, esfera, biomas, area_ha, pop_total, pop_ind,
    pop_quil, ppgiri, plano_manejo_1, ato_legal, doc_conselho
  FROM meio_ucs.vw_ucs WHERE cd_cnuc = $1 ORDER BY cd_cnuc`;

type OpcaoRow = { cd_cnuc: string; nm_uc: string };

type UnidadeRow = OpcaoRow & {
  ano_uc: string;
  grupo_manejo: string;
  cat_manejo: string;
  esfera: string;
  biomas: string;
  area_ha: NumericCell;
  pop_total: NumericCell;
  pop_ind: NumericCell;
  pop_quil: NumericCell;
  ppgiri: string;
  plano_manejo_1: string;
  ato_legal: string;
  doc_conselho: string;
};

const byNamePtBr = (left: UcOpcao, right: UcOpcao): number =>
  left.nome.localeCompare(right.nome, "pt-BR", { sensitivity: "base" });

/**
 * A UC que a aba mostra sem `?uc=`: a primeira em ordem alfabética, a mesma
 * que abre o combobox. Vazio quando não há UC nenhuma.
 *
 * @example ucPadrao([{ cdCnuc: "261928", nome: "Área de Proteção Ambiental Aldeia-Beberibe" }]) // "261928"
 */
export const ucPadrao = (opcoes: readonly UcOpcao[]): string =>
  opcoes[0]?.cdCnuc ?? "";

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyConservacaoUnidadePanel("261928").unidade // null
 */
export const emptyConservacaoUnidadePanel = (
  uc: string | null,
): ConservacaoUnidadePanelData => ({
  filters: { uc: uc ?? "" },
  opcoes: [],
  unidade: null,
  contorno: null,
});

const toUnidade = (row: UnidadeRow): UcUnidade => ({
  cdCnuc: row.cd_cnuc,
  nome: row.nm_uc,
  ano: row.ano_uc,
  grupo: row.grupo_manejo,
  categoria: row.cat_manejo,
  esfera: row.esfera,
  biomas: row.biomas,
  areaHa: Number(row.area_ha),
  popTotal: toNullableNumber(row.pop_total),
  popIndigena: toNullableNumber(row.pop_ind),
  popQuilombola: toNullableNumber(row.pop_quil),
  ppgiri: row.ppgiri,
  planoManejo: row.plano_manejo_1,
  atoLegal: row.ato_legal,
  conselhoGestor: row.doc_conselho,
});

const loadOpcoes = async (query: SqlQuery): Promise<UcOpcao[]> => {
  const rows = await query<OpcaoRow>(OPCOES_SQL, []);

  return rows
    .map((row) => ({ cdCnuc: row.cd_cnuc, nome: row.nm_uc }))
    .sort(byNamePtBr);
};

const loadUnidade = async (
  query: SqlQuery,
  uc: string,
): Promise<UcUnidade | null> => {
  const [row] = await query<UnidadeRow>(UNIDADE_SQL, [uc]);

  return row ? toUnidade(row) : null;
};

// INTENTIONAL: o contorno é enfeite do card, não pode derrubar a aba. Uma
// falha de leitura vira null (o card mostra "sem dado") e um log.
const loadContorno = async (
  readGeodata: GeodataJsonReader,
  uc: string,
): Promise<UcContorno | null> => {
  try {
    return buildUcContorno(await readGeodata(ucContornoSegments(uc)));
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "uc_contorno_unavailable",
        uc,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

/**
 * Carrega a aba "Visão por Unidade de Conservação": as UCs do filtro, a
 * escolhida e o contorno dela (`readGeodata`, o leitor do GEODATA_DIR). Sem `uc`, ou com um código
 * que não está nas opções, vale a UC padrão; só esse código chega ao leitor.
 *
 * @example await loadConservacaoUnidadePanel(queryDataDb, parseUcParam(searchParams.uc), readGeodataJson)
 */
export const loadConservacaoUnidadePanel = async (
  query: SqlQuery,
  uc: string | null,

  // IMPORTANT: obrigatório. Sem ele toda UC mostraria "sem dado" sem aviso,
  // igual a um GEODATA_DIR vazio; a página passa `readGeodataJson`.
  readGeodata: GeodataJsonReader,
): Promise<ConservacaoUnidadePanelData> => {
  const opcoes = await loadOpcoes(query);
  const known = opcoes.some((opcao) => opcao.cdCnuc === uc);
  const chosen = known && uc ? uc : ucPadrao(opcoes);
  const [unidade, contorno] = chosen
    ? await Promise.all([
        loadUnidade(query, chosen),
        loadContorno(readGeodata, chosen),
      ])
    : [null, null];

  return { filters: { uc: chosen }, opcoes, unidade, contorno };
};
