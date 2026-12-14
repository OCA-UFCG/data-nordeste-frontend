import type { QgisClass } from "@/features/panelMap/geodataTypes";
import type { MapBubble } from "@/features/panelMap/mapBubbles";
import type { MapRecorte } from "@/features/panelMap/mapRecorte";
import { TETO_DO_MAPA } from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";

// Vinho do Figma, o mesmo das bolhas do mapa antigo.
export const INOVA_BOLHA_COR = "#993F35";

// No mapa de círculos o estado é só fundo: uma faixa neutra, sem pílula na
// legenda (a legenda é a do tamanho do círculo).
export const INOVA_FUNDO_BOLHAS: readonly QgisClass[] = [
  { lower: 0, upper: TETO_DO_MAPA, label: "Estados", color: "#FAFAFA" },
];

/** O que o tamanho do círculo mede: projetos (por UF) ou valor (por município). */
export type InovaMedidaBolha = "projetos" | "valorTotal";

const porUf = (
  selecionados: ReadonlyMap<string, number>,
): Map<string, MapBubble> =>
  new Map(
    [...selecionados]
      .filter(([, total]) => total > 0)
      .map(([uf, total]) => [uf, { value: total, label: String(total) }]),
  );

const somaNoMunicipio = (
  atual: MapBubble | undefined,
  projeto: InovaProjeto & { posicao: [number, number] },
): MapBubble => {
  const quantos = Number(atual?.label ?? 0) + 1;

  return {
    value: (atual?.value ?? 0) + projeto.valorTotal,
    label: String(quantos),
    at: atual?.at ?? projeto.posicao,
  };
};

// WHY a chave "UF|município": dois municípios de UFs diferentes podem ter o
// mesmo nome, e o círculo é por município.
const porMunicipio = (projetos: readonly InovaProjeto[]) =>
  projetos.reduce((bolhas, projeto) => {
    if (!projeto.posicao) return bolhas;
    const chave = `${projeto.uf}|${projeto.municipio}`;

    return bolhas.set(
      chave,
      somaNoMunicipio(bolhas.get(chave), {
        ...projeto,
        posicao: projeto.posicao,
      }),
    );
  }, new Map<string, MapBubble>());

/**
 * Círculos do mapa de selecionados. Sem UF no recorte: um por UF, no ponto da
 * sigla, com tamanho e número = projetos selecionados. Com UF: um por
 * município dos projetos dela, na coordenada do cadastro, com tamanho = valor
 * total e número = projetos (revisão, item 2; D1).
 *
 * @example bolhasSelecionados(new Map([["MG", 2]]), projetosPorUf, { uf: [], mun: [] }).itens.get("MG") // { value: 2, label: "2" }
 */
export const bolhasSelecionados = (
  selecionados: ReadonlyMap<string, number>,
  projetos: ReadonlyMap<string, readonly InovaProjeto[]>,
  recorte: MapRecorte,
): { itens: Map<string, MapBubble>; medida: InovaMedidaBolha } => {
  const [uf] = recorte.uf;
  if (!uf) return { itens: porUf(selecionados), medida: "projetos" };

  return { itens: porMunicipio(projetos.get(uf) ?? []), medida: "valorTotal" };
};
