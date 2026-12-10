import type { InovaFilters } from "@/features/panels/inovaCultura/inovaCulturaFilters";
import type {
  InovaCulturaPanelData,
  InovaProjeto,
} from "@/features/panels/inovaCultura/inovaCulturaPanel";
import {
  detalhePorCategoria,
  detalhePorUf,
  type InovaDetalheItem,
  type InovaUfOpcao,
  type InovaUfValor,
  valoresPorUf,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import { projetosPorUf } from "@/features/panels/inovaCultura/inovaProjetosPorUf";
import type { PanelCardState } from "@/features/panels/panelCardState";

// Recorte padrão do edital: os 11 estados da área de atuação da Sudene.
export const INOVA_AREA_SUDENE = "Área da Sudene";

export type InovaMapaView = {
  modo: "classes" | "bolhas";
  inscritos: ReadonlyMap<string, number>;
  selecionados: ReadonlyMap<string, number>;

  // Projetos selecionados por UF, para o detalhe do mapa de selecionados.
  projetos: ReadonlyMap<string, InovaProjeto[]>;
  destaque: string | null;
};

// Nome do estado pelo código; a UF vem das linhas, então sempre existe na lista.
const nomeDaUf = (ufOptions: InovaUfOpcao[], uf: string): string =>
  ufOptions.find((opcao) => opcao.uf === uf)?.nome ?? uf;

/**
 * Texto da legenda dos números: o estado ou a categoria escolhidos, ou o
 * "Todos" da aba.
 *
 * @example describeInovaLegenda({ visao: "estados", uf: "BA", categoria: null }, ufOptions) // "Bahia"
 */
export const describeInovaLegenda = (
  filters: InovaFilters,
  ufOptions: InovaUfOpcao[],
): string => {
  if (filters.visao === "categoria")
    return filters.categoria ?? "Todas as categorias";

  return filters.uf ? nomeDaUf(ufOptions, filters.uf) : "Todos os estados";
};

/**
 * Subtítulo do card: o recorte escolhido ou a área da Sudene.
 *
 * @example describeInovaPlace({ visao: "categoria", uf: null, categoria: null }, ufOptions) // "Área da Sudene"
 */
export const describeInovaPlace = (
  filters: InovaFilters,
  ufOptions: InovaUfOpcao[],
): string => {
  if (filters.visao === "categoria")
    return filters.categoria ?? INOVA_AREA_SUDENE;

  return filters.uf ? nomeDaUf(ufOptions, filters.uf) : INOVA_AREA_SUDENE;
};

/**
 * Chip do "Compartilhar" e do cartaz: só o filtro da aba aberta.
 *
 * @example describeInovaChips({ visao: "estados", uf: null, categoria: null }, ufOptions) // ["Estado: Todos"]
 */
export const describeInovaChips = (
  filters: InovaFilters,
  ufOptions: InovaUfOpcao[],
): string[] => {
  if (filters.visao === "categoria")
    return [`Categoria: ${filters.categoria ?? "Todas"}`];

  return [`Estado: ${filters.uf ? nomeDaUf(ufOptions, filters.uf) : "Todos"}`];
};

// Os projetos vêm da mesma base que as contagens, para o detalhe de uma UF
// listar exatamente os projetos que o número dela conta.
const mapasPorUf = (base: InovaCulturaPanelData) => {
  const valores: InovaUfValor[] = valoresPorUf(base.linhas);

  return {
    inscritos: new Map(valores.map((valor) => [valor.uf, valor.inscritos])),
    selecionados: new Map(
      valores.map((valor) => [valor.uf, valor.selecionados]),
    ),
    projetos: projetosPorUf(base.projetos),
  };
};

// WARNING: na aba de estados o mapa de classes usa todas as UFs, não o recorte,
// para a faixa de cor não mudar quando o usuário escolhe um estado.
/**
 * Mapa da aba: classes com todas as UFs (estados) ou bolhas do recorte
 * (categoria).
 *
 * @example montarInovaMapa(data, recorte, { visao: "estados", uf: "BA", categoria: null }).destaque // "BA"
 */
export const montarInovaMapa = (
  data: InovaCulturaPanelData,
  recorte: InovaCulturaPanelData,
  filters: InovaFilters,
): InovaMapaView => {
  if (filters.visao === "categoria")
    return {
      modo: "bolhas",
      ...mapasPorUf(recorte),
      destaque: null,
    };

  return {
    modo: "classes",
    ...mapasPorUf(data),
    destaque: filters.uf,
  };
};

/**
 * Detalhe da aba (o diálogo "Detalhar"): na de estados, a lista de
 * categorias; na de categoria, a de estados.
 *
 * @example describeInovaDetalhe({ visao: "estados", uf: "BA", categoria: null }, recorte)[0].nome // "Educação cultural e criativa"
 */
export const describeInovaDetalhe = (
  filters: InovaFilters,
  recorte: InovaCulturaPanelData,
): InovaDetalheItem[] =>
  filters.visao === "estados"
    ? detalhePorCategoria(recorte.linhas)
    : detalhePorUf(recorte.linhas);

/**
 * Estado dos cards: o carregamento da página vence; depois do erro, o
 * "Tentar de novo" mostra o esqueleto enquanto o servidor consulta outra vez.
 *
 * @example resolveInovaCardState(false, true, true) // "loading"
 */
export const resolveInovaCardState = (
  loading: boolean,
  failed: boolean,
  retrying: boolean,
): PanelCardState => {
  if (loading || (failed && retrying)) return "loading";

  return failed ? "error" : "ok";
};
