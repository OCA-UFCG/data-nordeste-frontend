import {
  formatDolares,
  formatQuilos,
} from "@/features/panels/exportacao/exportacaoFormat";
import type {
  ExportacaoAnoValor,
  ExportacaoPais,
  ExportacaoPanelData,
} from "@/features/panels/exportacao/exportacaoPanel";
import { formatPercent } from "@/features/panels/format";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

const parte = (valor: number, total: number) =>
  formatPercent((100 * valor) / total, 1);

/**
 * Parágrafo "Panorama": valor e peso exportados no mês. Sem exportação, não
 * há texto.
 *
 * @example describeExportacaoPanorama({ fob: 3.01e9, kg: 4.75e9 }, "Nordeste · agosto de 2026") // "Em Nordeste · agosto de 2026, foram exportados $3,01 Bi em valor FOB, ou 4,75 Bi de quilos líquidos."
 */
export const describeExportacaoPanorama = (
  { fob, kg }: { fob: number; kg: number },
  recorte: string,
): string | null =>
  fob > 0
    ? `Em ${recorte}, foram exportados ${formatDolares(fob)} em valor FOB, ou ${formatQuilos(kg)} de quilos líquidos.`
    : null;

/**
 * Parágrafo "Destinos": os três países que mais receberam e a parte deles.
 *
 * @example describeExportacaoDestinos([{ nome: "China", iso: "156", fob: 50 }, { nome: "Espanha", iso: "724", fob: 50 }]) // "China (50,0%) e Espanha (50,0%) foram os principais destinos."
 */
export const describeExportacaoDestinos = (
  paises: readonly ExportacaoPais[],
): string | null => {
  const total = paises.reduce((soma, pais) => soma + pais.fob, 0);

  if (!total) return null;
  const nomes = paises
    .slice(0, 3)
    .map((pais) => `${pais.nome} (${parte(pais.fob, total)})`);
  const lista =
    nomes.length > 1
      ? `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`
      : nomes[0];

  return `${lista} ${nomes.length > 1 ? "foram os principais destinos" : "foi o principal destino"}.`;
};

/**
 * Parágrafo "Comparação": o mês escolhido contra o mesmo mês do ano anterior
 * na série. Sem o ano anterior, não há texto.
 *
 * @example describeExportacaoComparacao([{ ano: 2025, fob: 100 }, { ano: 2026, fob: 150 }], 2026, "agosto") // "Em relação a agosto de 2025, o valor exportado subiu 50,0%."
 */
export const describeExportacaoComparacao = (
  serie: readonly ExportacaoAnoValor[],
  ano: number,
  mes: string,
): string | null => {
  const atual = serie.find((item) => item.ano === ano);
  const anterior = serie.find((item) => item.ano === ano - 1);

  if (!atual || !anterior?.fob) return null;
  const variacao = (100 * (atual.fob - anterior.fob)) / anterior.fob;
  const verbo = variacao >= 0 ? "subiu" : "caiu";

  return `Em relação a ${mes} de ${ano - 1}, o valor exportado ${verbo} ${formatPercent(Math.abs(variacao), 1)}.`;
};

/**
 * Texto do "Veja análise": panorama do mês, comparação com o ano anterior e
 * principais destinos. Sem exportação no recorte, só a nota.
 *
 * @example buildExportacaoAnalise(panel, "Nordeste · agosto de 2026", "agosto").blocks[0].title // "Panorama"
 */
export const buildExportacaoAnalise = (
  data: ExportacaoPanelData,
  recorte: string,
  mes: string,
): PanelAnalysis => {
  const panorama = describeExportacaoPanorama(data.geral.totais, recorte);
  const comparacao = describeExportacaoComparacao(
    data.geral.serieAnual ?? [],
    data.filters.ano,
    mes,
  );
  const destinos = describeExportacaoDestinos(data.geral.paises);
  const blocks = [
    { title: "Panorama", text: panorama },
    { title: "Comparação", text: comparacao },
    { title: "Destinos", text: destinos },
  ].flatMap(({ title, text }) => (text ? [{ title, text }] : []));

  return {
    blocks,
    footnote: `Análise gerada a partir dos filtros: ${recorte}. A seção escolhida nas abas Produto e Mercado não muda este texto.`,
  };
};
