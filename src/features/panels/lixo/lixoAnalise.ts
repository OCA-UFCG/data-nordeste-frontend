import { formatNumber, formatPercent } from "@/features/panels/format";
import {
  domiciliosComColeta,
  percentualDomicilios,
  type LixoContagem,
  type LixoEstado,
  type LixoMunicipio,
  type LixoPanelData,
  type LixoSeriePonto,
} from "@/features/panels/lixo/lixoPanel";
import { LIXO_DESTINOS } from "@/features/panels/lixo/lixoRows";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

/**
 * Parágrafo "Panorama": o percentual com coleta e o de lixo jogado em terreno
 * baldio, encosta ou área pública (o texto do "Veja análise" do Power BI).
 * Sem domicílios, não há texto.
 *
 * @example describePanorama(totais, "Nordeste · 2022") // "No recorte Nordeste · 2022, 83,3% dos 18.794.816 domicílios tinham lixo coletado por serviço de limpeza ou depositado em caçamba. 1,5% tinham lixo jogado em terreno baldio, encosta ou área pública."
 */
export const describePanorama = (
  { total, destinos }: LixoContagem,
  place: string,
): string | null => {
  const coleta = percentualDomicilios(domiciliosComColeta(destinos), total);
  const jogado = percentualDomicilios(destinos.jogado, total);

  if (coleta === null || jogado === null) return null;

  return `No recorte ${place}, ${formatPercent(coleta)} dos ${formatNumber(total)} domicílios tinham lixo coletado por serviço de limpeza ou depositado em caçamba. ${formatPercent(jogado)} tinham lixo jogado em terreno baldio, encosta ou área pública.`;
};

const formatPontos = (value: number) =>
  `${value > 0 ? "+" : ""}${formatNumber(value, 1)} p.p.`;

/**
 * Parágrafo "Evolução": o percentual com coleta do primeiro ao último censo.
 * Com um censo só, não há texto.
 *
 * @example describeEvolucao([{ ano: 2010, percentual: 75 }, { ano: 2022, percentual: 83.3 }]) // "Entre 2010 e 2022, os domicílios com coleta passaram de 75,0% para 83,3% (+8,3 p.p.)."
 */
export const describeEvolucao = (
  serie: Pick<LixoSeriePonto, "ano" | "percentual">[],
): string | null => {
  const pontos = serie.filter(({ percentual }) => percentual !== null);

  if (pontos.length < 2) return null;
  const inicio = pontos[0];
  const fim = pontos[pontos.length - 1];
  const antes = inicio.percentual ?? 0;
  const depois = fim.percentual ?? 0;
  const pontosPercentuais = Math.round((depois - antes) * 10) / 10;

  return `Entre ${inicio.ano} e ${fim.ano}, os domicílios com coleta passaram de ${formatPercent(antes)} para ${formatPercent(depois)} (${formatPontos(pontosPercentuais)}).`;
};

/**
 * Parágrafo "Sem coleta": o destino mais comum fora da coleta. Sem domicílio
 * fora da coleta, não há texto.
 *
 * @example describeSemColeta(totais) // "Fora da coleta, o destino mais comum é queimado na propriedade: 14,6% dos domicílios."
 */
export const describeSemColeta = ({
  total,
  destinos,
}: LixoContagem): string | null => {
  const [maior] = LIXO_DESTINOS.filter(({ coleta }) => !coleta)
    .map((destino) => ({ ...destino, value: destinos[destino.key] }))
    .sort((a, b) => b.value - a.value);
  const percentual = percentualDomicilios(maior.value, total);

  if (!maior.value || percentual === null) return null;

  return `Fora da coleta, o destino mais comum é ${maior.label.toLowerCase()}: ${formatPercent(percentual)} dos domicílios.`;
};

/**
 * Parágrafo "Estados": o de maior e o de menor percentual com coleta.
 *
 * @example describeEstados(estados) // "Maior percentual com coleta: Pernambuco (90,1%). Menor: Maranhão (72,3%)."
 */
export const describeEstados = (estados: LixoEstado[]): string | null => {
  if (estados.length < 2) return null;
  const ordem = [...estados].sort((a, b) => b.percentual - a.percentual);
  const maior = ordem[0];
  const menor = ordem[ordem.length - 1];

  // INTENTIONAL: "Maior percentual com coleta: Bahia" evita o artigo de cada
  // estado, como no "Veja análise" da imunização.
  return `Maior percentual com coleta: ${maior.nome} (${formatPercent(maior.percentual)}). Menor: ${menor.nome} (${formatPercent(menor.percentual)}).`;
};

const abaixoDaMetade = ({ total, destinos }: LixoMunicipio) =>
  2 * domiciliosComColeta(destinos) < total;

/**
 * Parágrafo "Municípios": quantos têm coleta em menos da metade dos
 * domicílios. Com um município só, não há o que contar.
 *
 * @example describeMunicipios(porMunicipio) // "312 dos 1.794 municípios têm coleta em menos da metade dos domicílios."
 */
export const describeMunicipios = (
  municipios: LixoMunicipio[],
): string | null => {
  if (municipios.length < 2) return null;
  const abaixo = municipios.filter(abaixoDaMetade).length;
  const de = `dos ${formatNumber(municipios.length)} municípios`;

  if (abaixo === 0)
    return `Todos ${de} têm coleta em pelo menos metade dos domicílios.`;

  return abaixo === 1
    ? `1 ${de.replace("dos", "de")} tem coleta em menos da metade dos domicílios.`
    : `${formatNumber(abaixo)} ${de} têm coleta em menos da metade dos domicílios.`;
};

/**
 * Texto do "Veja análise" do destino do lixo, com os números do banco. Sem
 * domicílios no recorte não há texto (null). `place` já leva o ano
 * ("Nordeste · 2022").
 *
 * @example buildLixoAnalise(panel, "Nordeste · 2022")?.blocks[0].title // "Panorama"
 */
export const buildLixoAnalise = (
  data: Pick<LixoPanelData, "totais" | "serie" | "estados" | "porMunicipio">,
  place: string,
): PanelAnalysis | null => {
  const panorama = describePanorama(data.totais, place);

  if (!panorama) return null;
  const optional = [
    { title: "Evolução", text: describeEvolucao(data.serie) },
    { title: "Sem coleta", text: describeSemColeta(data.totais) },
    { title: "Estados", text: describeEstados(data.estados) },
    { title: "Municípios", text: describeMunicipios(data.porMunicipio) },
  ].flatMap(({ title, text }) => (text ? [{ title, text }] : []));

  return {
    blocks: [{ title: "Panorama", text: panorama }, ...optional],
    footnote: `Texto gerado conforme os filtros aplicados: ${place}.`,
  };
};
