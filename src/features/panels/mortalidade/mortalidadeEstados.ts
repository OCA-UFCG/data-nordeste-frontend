import type { MortalidadeMunicipio } from "@/features/panels/mortalidade/mortalidadePanel";
import { taxaMortalidadeInfantil } from "@/features/panels/mortalidade/mortalidadeTaxa";

type Contagem = { nascidos: number; obitos: number };

const somarPorEstado = (mapa: readonly MortalidadeMunicipio[]) => {
  const porEstado = new Map<string, Contagem>();

  mapa.forEach(({ uf, nascidos, obitos }) => {
    const soma = porEstado.get(uf) ?? { nascidos: 0, obitos: 0 };
    porEstado.set(uf, {
      nascidos: soma.nascidos + nascidos,
      obitos: soma.obitos + obitos,
    });
  });

  return porEstado;
};

/**
 * Taxa de cada estado para o hover do mapa, a partir da soma das contagens
 * dos seus municípios na área. IMPORTANT: sem isso o mapa soma os valores
 * municipais, o que serve para contagens e dá um número sem sentido para
 * taxas. Estado sem nascido vivo fica de fora (sem taxa).
 *
 * @example mortalidadeTaxaPorEstado(panel.mapa).get("PB") // 13.56...
 */
export const mortalidadeTaxaPorEstado = (
  mapa: readonly MortalidadeMunicipio[],
): Map<string, number> => {
  const taxas = new Map<string, number>();

  somarPorEstado(mapa).forEach(({ nascidos, obitos }, uf) => {
    const taxa = taxaMortalidadeInfantil(obitos, nascidos);
    if (taxa !== null) taxas.set(uf, taxa);
  });

  return taxas;
};
