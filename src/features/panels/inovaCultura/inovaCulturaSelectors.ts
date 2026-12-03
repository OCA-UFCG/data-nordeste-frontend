import type {
  InovaCulturaPanelData,
  InovaLinha,
} from "@/features/panels/inovaCultura/inovaCulturaPanel";
import type { InovaFilters } from "@/features/panels/inovaCultura/inovaCulturaFilters";

type Contagens = {
  inscritos: number;
  habilitados: number;
  selecionados: number;
};

type Grupo = Contagens & { chave: string; nome: string };

const porNome = (a: { nome: string }, b: { nome: string }) =>
  a.nome.localeCompare(b.nome, "pt-BR");

// Agrupa e soma; o mesmo critério de ordem vale para UFs, categorias e estados
// (maior número de inscritos primeiro, empate pelo nome).
const agrupar = <T extends Contagens>(
  linhas: readonly T[],
  chaveDe: (linha: T) => string,
  nomeDe: (linha: T) => string,
): Grupo[] => {
  const grupos = new Map<string, Grupo>();

  for (const linha of linhas) {
    const chave = chaveDe(linha);
    const atual = grupos.get(chave) ?? {
      chave,
      nome: nomeDe(linha),
      inscritos: 0,
      habilitados: 0,
      selecionados: 0,
    };
    grupos.set(chave, {
      ...atual,
      inscritos: atual.inscritos + linha.inscritos,
      habilitados: atual.habilitados + linha.habilitados,
      selecionados: atual.selecionados + linha.selecionados,
    });
  }

  return [...grupos.values()].sort(
    (a, b) => b.inscritos - a.inscritos || porNome(a, b),
  );
};

export type InovaTotais = {
  valorTotal: number;
  subvencao: number;
  contrapartida: number;
  inscritos: number;
  habilitados: number;
  selecionados: number;
  selecaoEntreHabilitados: number | null;
};

/**
 * Filtra linhas e projetos pela aba: estados filtra pela UF, categoria pela
 * categoria; sem o valor da aba, tudo.
 *
 * @example filtrarInova(data, { visao: "estados", uf: "BA", categoria: null }).linhas.length // 1
 */
export const filtrarInova = (
  data: InovaCulturaPanelData,
  filters: InovaFilters,
): InovaCulturaPanelData => {
  if (filters.visao === "estados" && filters.uf) {
    const { uf } = filters;

    return {
      linhas: data.linhas.filter((linha) => linha.uf === uf),
      projetos: data.projetos.filter((projeto) => projeto.uf === uf),
    };
  }
  if (filters.visao === "categoria" && filters.categoria) {
    const { categoria } = filters;

    return {
      linhas: data.linhas.filter((linha) => linha.categoria === categoria),
      projetos: data.projetos.filter(
        (projeto) => projeto.categoria === categoria,
      ),
    };
  }

  return data;
};

const somaDe = (valores: number[]): number =>
  valores.reduce((total, valor) => total + valor, 0);

// Taxa de seleção em escala 0–100; sem habilitados não há taxa para mostrar.
const taxaSelecao = (selecionados: number, habilitados: number) =>
  habilitados === 0 ? null : (selecionados / habilitados) * 100;

/**
 * Totais do recorte: valores dos projetos, contagens das linhas e a taxa de
 * seleção entre os habilitados (null sem habilitados).
 *
 * @example totaisInova(data).selecaoEntreHabilitados // 14.864864864864865 (11 de 74)
 */
export const totaisInova = (data: InovaCulturaPanelData): InovaTotais => {
  const { linhas, projetos } = data;
  const inscritos = somaDe(linhas.map((linha) => linha.inscritos));
  const habilitados = somaDe(linhas.map((linha) => linha.habilitados));
  const selecionados = somaDe(linhas.map((linha) => linha.selecionados));

  return {
    valorTotal: somaDe(projetos.map((projeto) => projeto.valorTotal)),
    subvencao: somaDe(projetos.map((projeto) => projeto.subvencao)),
    contrapartida: somaDe(projetos.map((projeto) => projeto.contrapartida)),
    inscritos,
    habilitados,
    selecionados,
    selecaoEntreHabilitados: taxaSelecao(selecionados, habilitados),
  };
};

export type InovaUfValor = {
  uf: string;
  nome: string;
  inscritos: number;
  habilitados: number;
  selecionados: number;
};

/**
 * Totais por UF para o mapa e a tabela de estados, do maior para o menor.
 *
 * @example valoresPorUf([{ uf: "BA", estado: "Bahia", categoria: "X", inscritos: 2, habilitados: 1, selecionados: 0 }])[0] // { uf: "BA", nome: "Bahia", inscritos: 2, habilitados: 1, selecionados: 0 }
 */
export const valoresPorUf = (linhas: InovaLinha[]): InovaUfValor[] =>
  agrupar(
    linhas,
    (linha) => linha.uf,
    (linha) => linha.estado,
  ).map(({ chave, nome, inscritos, habilitados, selecionados }) => ({
    uf: chave,
    nome,
    inscritos,
    habilitados,
    selecionados,
  }));

export type InovaEtapaKey = "inscritos" | "habilitados" | "selecionados";

const ROTULO_SINGULAR: Record<InovaEtapaKey, string> = {
  inscritos: "inscrito",
  habilitados: "habilitado",
  selecionados: "selecionado",
};

/**
 * Rótulo de uma contagem de etapa com concordância: "1 selecionado", mas
 * "0 selecionados" e "11 selecionados".
 *
 * @example rotuloEtapa("selecionados", 1) // "selecionado"
 */
export const rotuloEtapa = (key: InovaEtapaKey, valor: number): string =>
  valor === 1 ? ROTULO_SINGULAR[key] : key;

export type InovaEtapa = {
  key: InovaEtapaKey;
  valor: number;
  pctInscritos: number | null;
};

/**
 * As três etapas do funil com a parcela de inscritos. Inscritos vale 100, ou
 * null quando não há inscritos.
 *
 * @example etapasFunil(totaisInova(data))[1].pctInscritos // 28.46 (74 de 260)
 */
export const etapasFunil = (totais: InovaTotais): InovaEtapa[] => {
  const { inscritos } = totais;
  const etapa = (key: InovaEtapaKey): InovaEtapa => ({
    key,
    valor: totais[key],
    pctInscritos: inscritos === 0 ? null : (totais[key] / inscritos) * 100,
  });

  return [etapa("inscritos"), etapa("habilitados"), etapa("selecionados")];
};

export type InovaDetalheItem = {
  nome: string;
  inscritos: number;
  habilitados: number;
  selecionados: number;
};

/**
 * Detalhe por categoria, para a lista da aba de categoria.
 *
 * @example detalhePorCategoria(linhas)[0].nome // "Tecnologias e mídias interativas"
 */
export const detalhePorCategoria = (linhas: InovaLinha[]): InovaDetalheItem[] =>
  agrupar(
    linhas,
    (linha) => linha.categoria,
    (linha) => linha.categoria,
  ).map(({ nome, inscritos, habilitados, selecionados }) => ({
    nome,
    inscritos,
    habilitados,
    selecionados,
  }));

/**
 * Detalhe por estado (nome completo), para a lista da aba de estados.
 *
 * @example detalhePorUf(linhas)[0].nome // "Pernambuco"
 */
export const detalhePorUf = (linhas: InovaLinha[]): InovaDetalheItem[] =>
  agrupar(
    linhas,
    (linha) => linha.estado,
    (linha) => linha.estado,
  ).map(({ nome, inscritos, habilitados, selecionados }) => ({
    nome,
    inscritos,
    habilitados,
    selecionados,
  }));

/**
 * Categorias distintas, em ordem pt-BR, para o filtro.
 *
 * @example categoriasInova(data)[0] // "Audiovisual e sua indústria"
 */
export const categoriasInova = (data: InovaCulturaPanelData): string[] =>
  [...new Set(data.linhas.map((linha) => linha.categoria))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );

export type InovaUfOpcao = { uf: string; nome: string };

/**
 * UFs distintas com o nome do estado, em ordem pt-BR, para o filtro.
 *
 * @example ufsInova(data)[0] // { uf: "AL", nome: "Alagoas" }
 */
export const ufsInova = (data: InovaCulturaPanelData): InovaUfOpcao[] => {
  const porUf = new Map<string, InovaUfOpcao>();

  for (const linha of data.linhas) {
    porUf.set(linha.uf, { uf: linha.uf, nome: linha.estado });
  }

  return [...porUf.values()].sort(porNome);
};
