import {
  formatContagemCompacta,
  formatTaxaMortalidade,
} from "@/features/panels/mortalidade/mortalidadeFormat";
import type {
  MortalidadePanelData,
  MortalidadeResumo,
} from "@/features/panels/mortalidade/mortalidadePanel";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O nome curto do recorte vai no meio da frase; o completo, no rodapé.
type MortalidadeAnaliseInput = {
  data: MortalidadePanelData;
  place: string;
  placeFull: string;
};

const POR_MIL = "por mil";

// O primeiro ano da série com taxa, quando é anterior ao ano escolhido.
const primeiroAno = ({ serie, filters }: MortalidadePanelData) =>
  serie.find((ponto) => ponto.ano < filters.ano && ponto.taxa !== null) ?? null;

const panoramaBlock = (
  { data, place }: MortalidadeAnaliseInput,
  resumo: MortalidadeResumo,
): PanelAnalysisBlock => {
  const taxa =
    resumo.taxa === null
      ? ""
      : `, uma taxa de ${formatTaxaMortalidade(resumo.taxa)} ${POR_MIL}`;
  const antes = primeiroAno(data);
  const comparacao =
    antes?.taxa == null
      ? ""
      : ` Em ${antes.ano}, a taxa era de ${formatTaxaMortalidade(antes.taxa)}.`;

  return {
    title: "Panorama",
    text: `Em ${data.filters.ano}, no recorte selecionado (${place}), foram registrados ${formatContagemCompacta(resumo.obitos)} óbitos infantis em ${formatContagemCompacta(resumo.nascidos)} nascidos vivos${taxa}.${comparacao}`,
  };
};

const nomeDoEstado = (data: MortalidadePanelData, sigla: string) =>
  data.ufs.find((uf) => uf.sigla === sigla)?.nome ?? sigla;

// Só com mais de um estado no recorte faz sentido dizer qual tem mais óbitos.
const estadoSentence = (data: MortalidadePanelData): string | null => {
  const [maior] = data.estados;
  if (!maior || data.estados.length < 2) return null;

  return `${nomeDoEstado(data, maior.uf)} tem o maior número de óbitos (${formatContagemCompacta(maior.obitos)}).`;
};

// Os municípios empatados com a maior taxa entram juntos ("Parari e São Félix
// do Piauí, com 111,11 por mil").
const rankingSentence = ({ ranking }: MortalidadePanelData): string | null => {
  const topo = ranking[0]?.taxa;
  if (topo === null || topo === undefined) return null;

  const nomes = ranking
    .filter((item) => item.taxa === topo)
    .map((item) => item.nome);
  const lista =
    nomes.length > 1
      ? `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}`
      : nomes[0];

  return `A maior taxa está em ${lista}, com ${formatTaxaMortalidade(topo)} ${POR_MIL}. Em municípios pequenos, poucos óbitos já elevam bastante a taxa.`;
};

const territorioBlock = (
  data: MortalidadePanelData,
): PanelAnalysisBlock | null => {
  const sentences = [estadoSentence(data), rankingSentence(data)].filter(
    (sentence): sentence is string => sentence !== null,
  );

  return sentences.length
    ? { title: "Estados e municípios", text: sentences.join(" ") }
    : null;
};

/**
 * Texto do "Veja mais" do painel de mortalidade infantil (`miText` do
 * protótipo): o panorama do recorte no ano, com o primeiro ano da série para
 * comparar, e o estado com mais óbitos e os municípios com maior taxa. Null
 * sem nascido vivo no recorte, quando o painel mostra o aviso.
 *
 * @example buildMortalidadeAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildMortalidadeAnalise = (
  input: MortalidadeAnaliseInput,
): PanelAnalysis | null => {
  const { resumo } = input.data;
  if (!resumo) return null;

  const territorio = territorioBlock(input.data);
  const panorama = panoramaBlock(input, resumo);

  return {
    blocks: territorio ? [panorama, territorio] : [panorama],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${input.data.filters.ano}.`,
  };
};
