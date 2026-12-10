import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";

/**
 * Projetos selecionados de cada UF, do maior valor total para o menor, para o
 * "Detalhes do projeto" do mapa de selecionados (o que o Power BI mostrava ao
 * passar o mouse no círculo do município). UF sem projeto fica fora do mapa.
 *
 * @example projetosPorUf(projetos).get("CE")?.map((projeto) => projeto.municipio) // ["Pacoti", "Fortaleza"]
 */
export const projetosPorUf = (
  projetos: readonly InovaProjeto[],
): ReadonlyMap<string, InovaProjeto[]> => {
  const porUf = new Map<string, InovaProjeto[]>();

  for (const projeto of projetos) {
    porUf.set(projeto.uf, [...(porUf.get(projeto.uf) ?? []), projeto]);
  }
  for (const lista of porUf.values()) {
    lista.sort((a, b) => b.valorTotal - a.valorTotal);
  }

  return porUf;
};

/**
 * Localização do projeto no detalhe: município e estado, como no Power BI
 * ("Fortaleza, Ceará"), sem o "Brasil", que no edital é sempre o mesmo. O
 * cadastro pode trazer o município vazio; aí fica só o estado.
 *
 * @example localizacaoDoProjeto("Fortaleza", "Ceará") // "Fortaleza, Ceará"
 */
export const localizacaoDoProjeto = (
  municipio: string,
  estado: string,
): string => (municipio ? `${municipio}, ${estado}` : estado);
