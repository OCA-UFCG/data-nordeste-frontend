import { formatMediaNacional } from "@/features/panels/analfabetismo/analfabetismoClasses";
import { formatTaxa } from "@/features/panels/analfabetismo/analfabetismoFormat";
import type {
  AnalfabetismoAno,
  AnalfabetismoPanelData,
  AnalfabetismoResumo,
} from "@/features/panels/analfabetismo/analfabetismoPanel";
import { formatPessoas } from "@/features/panels/format";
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

// INTENTIONAL: o modelo do time de dados (03/12/2026) foi escrito para um
// município ("de Fortaleza (CE)"). Em recortes maiores, "do recorte
// selecionado (Nordeste)" evita errar o artigo de cada área e estado, como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: AnalfabetismoAnaliseInput) =>
  data.filters.mun?.length === 1
    ? `de ${place}`
    : `do recorte selecionado (${place})`;

// Uma casa, como nos cards do painel.
const taxaDoCenso = ({ naoAlfabetizadas, total }: AnalfabetismoAno) =>
  total > 0 ? formatTaxa((100 * naoAlfabetizadas) / total) : null;

const mediaNacionalClause = ({ mediaNacional }: AnalfabetismoPanelData) =>
  mediaNacional === null
    ? ""
    : `, ante uma média nacional de ${formatMediaNacional(mediaNacional)} no mesmo ano`;

const panoramaBlock = (
  input: AnalfabetismoAnaliseInput,
  resumo: AnalfabetismoResumo,
): PanelAnalysisBlock => ({
  title: "Panorama",
  text:
    `No Censo de ${input.data.filters.ano}, a população de 15 anos ou mais ${describeLugar(input)} foi de ${formatPessoas(resumo.total)}. ` +
    `O número de pessoas alfabetizadas foi de ${formatPessoas(resumo.alfabetizadas)}, e o de não alfabetizadas, de ${formatPessoas(resumo.naoAlfabetizadas)}. ` +
    `A taxa de analfabetismo correspondente foi de ${formatTaxa(resumo.taxa)}${mediaNacionalClause(input.data)}.`,
});

// Decisão da Rayane (03/12/2026, como no PIB): comparar com a edição
// anterior ao ano do filtro (2022 → 2010 → 2000). Em 2000 não há anterior, e
// o bloco some.
const censoAnterior = ({ serie, filters }: AnalfabetismoPanelData) =>
  serie.filter((point) => point.ano < filters.ano).at(-1);

const comparacaoBlock = (
  data: AnalfabetismoPanelData,
): PanelAnalysisBlock | null => {
  const anterior = censoAnterior(data);
  const taxa = anterior && taxaDoCenso(anterior);

  if (!anterior || !taxa) return null;

  return {
    title: "Censo anterior",
    text: `No Censo de ${anterior.ano} (edição anterior), a taxa de analfabetismo havia sido de ${taxa}.`,
  };
};

/**
 * Texto do "Veja análise" do analfabetismo (modelo do time de dados,
 * 03/12/2026): a população de 15 anos ou mais, alfabetizadas e não
 * alfabetizadas, a taxa com a média nacional e a taxa do censo anterior. Null
 * sem ninguém de 15 anos ou mais no recorte, quando o painel mostra o aviso.
 *
 * @example buildAnalfabetismoAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildAnalfabetismoAnalise = (
  input: AnalfabetismoAnaliseInput,
): PanelAnalysis | null => {
  const { resumo } = input.data;

  if (!resumo) return null;
  const comparacao = comparacaoBlock(input.data);

  return {
    blocks: [panoramaBlock(input, resumo), ...(comparacao ? [comparacao] : [])],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${input.data.filters.ano}.`,
  };
};
