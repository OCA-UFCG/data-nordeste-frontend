import { formatMediaNacional } from "@/features/panels/analfabetismo/analfabetismoClasses";
import {
  formatPessoasExtenso,
  formatTaxa,
} from "@/features/panels/analfabetismo/analfabetismoFormat";
import { ANALFABETISMO_CORES } from "@/features/panels/analfabetismo/analfabetismoGroups";
import type {
  AnalfabetismoPanelData,
  AnalfabetismoResumo,
} from "@/features/panels/analfabetismo/analfabetismoPanel";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O nome curto do recorte vai no meio da frase; o completo, no rodapé.
type AnalfabetismoAnaliseInput = {
  data: AnalfabetismoPanelData;
  place: string;
  placeFull: string;
};

const ANALFABETA =
  "pessoas de 15 anos ou mais não sabiam ler ou escrever um bilhete simples";

// O primeiro censo da série, quando é anterior ao ano escolhido.
const firstCensus = ({ serie, filters }: AnalfabetismoPanelData) =>
  serie.find((point) => point.ano < filters.ano) ?? null;

const panoramaBlock = (
  { data, place }: AnalfabetismoAnaliseInput,
  resumo: AnalfabetismoResumo,
): PanelAnalysisBlock => {
  const { mediaNacional, filters } = data;
  const first = firstCensus(data);
  const before = first
    ? ` Eram ${formatPessoasExtenso(first.naoAlfabetizadas)} em ${first.ano}.`
    : "";
  const media =
    mediaNacional === null
      ? ""
      : `, contra a média nacional de ${formatMediaNacional(mediaNacional)}`;

  return {
    title: "Panorama",
    text: `Em ${filters.ano}, no recorte selecionado (${place}), ${formatPessoasExtenso(resumo.naoAlfabetizadas)} de ${ANALFABETA}.${before} A taxa de analfabetismo é de ${formatTaxa(resumo.taxa)}${media}.`,
  };
};

// `porte` vem da menor taxa para a maior.
const porteSentence = ({ porte }: AnalfabetismoPanelData): string | null => {
  if (porte.length < 2) return null;
  const lowest = porte[0];
  const highest = porte[porte.length - 1];

  return `A taxa é maior nos municípios de ${highest.porte.toLowerCase()} habitantes (${formatTaxa(highest.taxa)}) e menor nos de ${lowest.porte.toLowerCase()} habitantes (${formatTaxa(lowest.taxa)}).`;
};

const highestCorIdade = ({ corIdade }: AnalfabetismoPanelData) =>
  corIdade
    .flatMap((row) =>
      row.taxas.map((taxa, index) => ({
        faixa: row.faixa,
        cor: ANALFABETISMO_CORES[index].value,
        taxa,
      })),
    )
    .filter(
      (cell): cell is typeof cell & { taxa: number } => cell.taxa !== null,
    )
    .sort((a, b) => b.taxa - a.taxa)[0];

const corIdadeSentence = (data: AnalfabetismoPanelData): string | null => {
  const highest = highestCorIdade(data);

  if (!highest) return null;

  return `A maior taxa por idade e cor ou raça está entre as pessoas de cor ou raça ${highest.cor.toLowerCase()} com ${highest.faixa} (${formatTaxa(highest.taxa)}).`;
};

const desigualdadesBlock = (
  input: AnalfabetismoAnaliseInput,
): PanelAnalysisBlock | null => {
  const sentences = [
    porteSentence(input.data),
    corIdadeSentence(input.data),
  ].filter((sentence): sentence is string => sentence !== null);

  return sentences.length
    ? { title: "Desigualdades", text: sentences.join(" ") }
    : null;
};

/**
 * Texto do "Veja mais" do painel de analfabetismo (`anText` do protótipo):
 * panorama do recorte no ano, com o primeiro censo para comparar, e as
 * desigualdades por porte municipal e por idade × cor ou raça. Null sem
 * ninguém de 15 anos ou mais no recorte, quando o painel mostra o aviso.
 *
 * @example buildAnalfabetismoAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildAnalfabetismoAnalise = (
  input: AnalfabetismoAnaliseInput,
): PanelAnalysis | null => {
  const { resumo } = input.data;

  if (!resumo) return null;
  const panorama = panoramaBlock(input, resumo);
  const desigualdades = desigualdadesBlock(input);

  return {
    blocks: desigualdades ? [panorama, desigualdades] : [panorama],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${input.data.filters.ano}.`,
  };
};
