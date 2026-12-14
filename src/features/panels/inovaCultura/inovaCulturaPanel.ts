import {
  INOVA_LINHAS_SQL,
  INOVA_PROJETOS_SQL,
} from "@/features/panels/inovaCultura/inovaCulturaRows";
import {
  toNullableNumber,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// Uma linha por UF e categoria: inscritos, habilitados e selecionados.
export type InovaLinha = {
  uf: string;
  estado: string;
  categoria: string;
  inscritos: number;
  habilitados: number;
  selecionados: number;
};

// Um projeto selecionado, com os valores em reais do edital.
export type InovaProjeto = {
  titulo: string;
  categoria: string;
  uf: string;
  municipio: string;
  subvencao: number;
  contrapartida: number;
  valorTotal: number;

  // [longitude, latitude] do município do projeto, para o círculo no mapa.
  // Ausente quando o cadastro não tem as coordenadas.
  posicao?: [number, number];
};

export type InovaCulturaPanelData = {
  linhas: InovaLinha[];
  projetos: InovaProjeto[];
};

type LinhaRow = {
  uf: string | null;
  estado: string | null;
  categoria: string | null;
  inscritos: NumericCell;
  habilitados: NumericCell;
  selecionados: NumericCell;
};

type ProjetoRow = {
  titulo_projeto: string | null;
  categoria: string | null;
  uf: string | null;
  municipio: string | null;
  subvencao: NumericCell;
  contrapartida: NumericCell;
  valor_total: NumericCell;
  latitude?: NumericCell;
  longitude?: NumericCell;
};

// WARNING: uma coluna de texto pode vir NULL do banco; sem este tratamento,
// um único municipio NULL lança TypeError e derruba o painel inteiro.
const trimText = (value: string | null): string => (value ?? "").trim();

// IMPORTANT: o pg devolve `numeric` como texto, por isso toda coluna numérica
// passa por toNumber; texto vem com espaços do cadastro, e o trim evita que
// "BA " e "BA" virem UFs diferentes nos filtros.
const mapLinha = (row: LinhaRow): InovaLinha => ({
  uf: trimText(row.uf),
  estado: trimText(row.estado),
  categoria: trimText(row.categoria),
  inscritos: toNumber(row.inscritos),
  habilitados: toNumber(row.habilitados),
  selecionados: toNumber(row.selecionados),
});

// Sem latitude ou longitude, o projeto fica sem posição: o mapa não o desenha,
// mas ele continua nos números e no detalhe.
const posicaoDe = (row: ProjetoRow): Pick<InovaProjeto, "posicao"> => {
  const lat = toNullableNumber(row.latitude ?? null);
  const lng = toNullableNumber(row.longitude ?? null);

  return lat === null || lng === null ? {} : { posicao: [lng, lat] };
};

const mapProjeto = (row: ProjetoRow): InovaProjeto => ({
  titulo: trimText(row.titulo_projeto),
  categoria: trimText(row.categoria),
  uf: trimText(row.uf),
  municipio: trimText(row.municipio),
  subvencao: toNumber(row.subvencao),
  contrapartida: toNumber(row.contrapartida),
  valorTotal: toNumber(row.valor_total),
  ...posicaoDe(row),
});

const loadLinhas = async (query: SqlQuery): Promise<InovaLinha[]> => {
  const rows = await query<LinhaRow>(INOVA_LINHAS_SQL, []);

  return rows.map(mapLinha);
};

const loadProjetos = async (query: SqlQuery): Promise<InovaProjeto[]> => {
  const rows = await query<ProjetoRow>(INOVA_PROJETOS_SQL, []);

  return rows.map(mapProjeto);
};

/**
 * Dados do painel Inova Cultura: as linhas por UF e categoria e os projetos
 * selecionados. As duas consultas são independentes e rodam em paralelo.
 *
 * @example await loadInovaCulturaPanel(queryDataDb) // { linhas: [{ uf: "BA", ... }], projetos: [...] }
 */
export const loadInovaCulturaPanel = async (
  query: SqlQuery,
): Promise<InovaCulturaPanelData> => {
  const [linhas, projetos] = await Promise.all([
    loadLinhas(query),
    loadProjetos(query),
  ]);

  return { linhas, projetos };
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, e os filtros
 * então mantêm o que a URL pediu.
 *
 * @example emptyInovaCulturaPanel().linhas // []
 */
export const emptyInovaCulturaPanel = (): InovaCulturaPanelData => ({
  linhas: [],
  projetos: [],
});
