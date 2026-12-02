import {
  taxaAlfabetizacao,
  type AlfabetizacaoCenso,
  type AlfabetizacaoContagem,
  type AlfabetizacaoPanelData,
  type TaxaEstado,
  type TaxaFaixa,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

const taxaDe = ({ alfabetizados, populacao }: AlfabetizacaoContagem) =>
  taxaAlfabetizacao(alfabetizados, populacao);

const pontos = (value: number) =>
  `${formatNumber(Math.abs(value), 1)} ${Math.abs(value) === 1 ? "ponto percentual" : "pontos percentuais"}`;

const diferencaEmPontos = (depois: number, antes: number) =>
  Math.round(10 * (depois - antes)) / 10;

const comparacaoGeral = (taxaGrupo: number, geral: number | null) => {
  if (geral === null) return "";
  const diferenca = diferencaEmPontos(geral, taxaGrupo);
  const posicao = diferenca >= 0 ? "acima" : "abaixo";

  return diferenca === 0
    ? ` Na população total, a taxa é a mesma (${formatPercent(geral)}).`
    : ` Na população total, a taxa é de ${formatPercent(geral)}, ${pontos(diferenca)} ${posicao}.`;
};

/**
 * Parágrafo "Panorama": a taxa da população do painel, quantas pessoas ela
 * representa e a distância para a população total do mesmo recorte.
 * `pessoas`: como o texto chama a população ("pessoas quilombolas").
 *
 * @example describePanorama({ grupo: quilombolas, geral, pessoas: "pessoas quilombolas" }, "Nordeste") // "No recorte Nordeste, 78,4% das pessoas quilombolas de 15 anos ou mais sabem ler e escrever (541.313 de 690.459). Na população total, a taxa é de 85,8%, 7,4 pontos percentuais acima."
 */
export const describePanorama = (
  {
    grupo,
    geral,
    pessoas,
  }: {
    grupo: AlfabetizacaoContagem;
    geral: AlfabetizacaoContagem;
    pessoas: string;
  },
  place: string,
): string | null => {
  const taxa = taxaDe(grupo);

  if (taxa === null) return null;
  const contagem = `${formatNumber(grupo.alfabetizados)} de ${formatNumber(grupo.populacao)}`;

  return `No recorte ${place}, ${formatPercent(taxa)} das ${pessoas} de 15 anos ou mais sabem ler e escrever (${contagem}).${comparacaoGeral(taxa, taxaDe(geral))}`;
};

const taxaDoCenso = ({ ano, contagem }: AlfabetizacaoCenso) => {
  const taxa = taxaDe(contagem);

  return taxa === null ? null : { ano, taxa };
};

/**
 * Parágrafo "Evolução": o primeiro e o último censo da série histórica, com a
 * variação em pontos percentuais. Sem dois censos com população, não há texto.
 *
 * @example describeEvolucao(serie) // "A taxa passou de 75,6% em 2010 para 82,0% em 2022, 6,4 pontos percentuais a mais."
 */
export const describeEvolucao = (
  serie: AlfabetizacaoCenso[],
): string | null => {
  const taxas = serie.map(taxaDoCenso).filter((censo) => censo !== null);

  if (taxas.length < 2) return null;
  const primeiro = taxas[0];
  const ultimo = taxas[taxas.length - 1];
  const diferenca = diferencaEmPontos(ultimo.taxa, primeiro.taxa);
  const sentido = diferenca >= 0 ? "a mais" : "a menos";
  const variacao =
    diferenca === 0 ? "sem variação" : `${pontos(diferenca)} ${sentido}`;

  return `A taxa passou de ${formatPercent(primeiro.taxa)} em ${primeiro.ano} para ${formatPercent(ultimo.taxa)} em ${ultimo.ano}, ${variacao}.`;
};

/**
 * Parágrafo "Estados": o maior e o menor; com um estado só, não há o que comparar.
 *
 * @example describeEstados(estados) // "Maior taxa: Bahia (81,7%). Menor taxa: Alagoas (70,2%)."
 */
export const describeEstados = (estados: TaxaEstado[]): string | null => {
  if (estados.length < 2) return null;
  const ordem = [...estados].sort((a, b) => b.taxa - a.taxa);
  const maior = ordem[0];
  const menor = ordem[ordem.length - 1];

  // INTENTIONAL: "Maior taxa: Bahia" evita o artigo de cada estado (da Bahia,
  // do Ceará, de Pernambuco), que o texto gerado não sabe escolher.
  return `Maior taxa: ${maior.nome} (${formatPercent(maior.taxa)}). Menor taxa: ${menor.nome} (${formatPercent(menor.taxa)}).`;
};

const faixaLine = ({ faixa, homens, mulheres }: TaxaFaixa) => {
  if (homens === null || mulheres === null) return null;

  return `${faixa}: ${formatPercent(homens)} dos homens e ${formatPercent(mulheres)} das mulheres.`;
};

/**
 * Lista "Faixa etária e sexo": a faixa mais jovem e a mais velha, que mostram
 * a queda da taxa com a idade.
 *
 * @example describeFaixas(faixas) // ["15 a 19 anos: 95,1% dos homens e 98,1% das mulheres.", "65 anos ou mais: 42,3% dos homens e 40,8% das mulheres."]
 */
export const describeFaixas = (faixas: TaxaFaixa[]): string[] => {
  const extremos = [faixas[faixas.length - 1], faixas[0]];

  return extremos
    .filter((faixa) => faixa !== undefined)
    .map(faixaLine)
    .filter((line) => line !== null);
};

type AnaliseInput = Pick<
  AlfabetizacaoPanelData,
  "grupo" | "geral" | "estados" | "faixas" | "serie"
> & { ano: number; pessoas: string };

/**
 * Texto do "Veja mais" da alfabetização, com os números do banco. Sem a
 * população do painel no recorte não há texto (null). Desde 02/12/2026 só o
 * painel indígena o usa: o quilombola tem o modelo do time de dados
 * (`buildAlfabetizacaoQuilombolaAnalise`).
 *
 * @example buildAlfabetizacaoAnalise({ ...panel, ano: 2022, pessoas: "pessoas quilombolas" }, "Nordeste")?.blocks[0].title // "Panorama"
 */
export const buildAlfabetizacaoAnalise = (
  data: AnaliseInput,
  place: string,
): PanelAnalysis | null => {
  const panorama = describePanorama(data, place);

  if (!panorama) return null;
  const evolucao = describeEvolucao(data.serie);
  const estados = describeEstados(data.estados);
  const faixas = describeFaixas(data.faixas);

  return {
    blocks: [
      { title: "Panorama", text: panorama },
      ...(evolucao ? [{ title: "Evolução", text: evolucao }] : []),
      ...(estados ? [{ title: "Estados", text: estados }] : []),
      ...(faixas.length
        ? [{ title: "Faixa etária e sexo", items: faixas }]
        : []),
    ],
    footnote: `Texto gerado conforme os filtros: ${place} · Censo ${data.ano}.`,
  };
};
