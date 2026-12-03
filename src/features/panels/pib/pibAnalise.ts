import { formatNumber } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type { PibComposicao } from "@/features/panels/pib/pibComposicao";
import type {
  PibPanelData,
  PibYearPoint,
} from "@/features/panels/pib/pibPanel";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type PibAnaliseInput = {
  data: PibPanelData;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo do time de dados (03/12/2026) foi escrito para um
// município ("de Fortaleza (CE)"). Em recortes maiores, "do recorte
// selecionado (Nordeste)" evita errar o artigo de cada área e estado, como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: PibAnaliseInput) =>
  data.filters.mun?.length === 1
    ? `de ${place}`
    : `do recorte selecionado (${place})`;

// Como no modelo: "R$ … mil". A série guarda o PIB em reais (`pib_total`).
const formatReaisMil = (reais: number) =>
  `R$ ${formatNumber(Math.round(reais / 1000))} mil`;

const formatMil = (mil: number) => `R$ ${formatNumber(mil)} mil`;

const pontoDoAno = (data: PibPanelData, ano: number) =>
  data.serie.find((point) => point.ano === ano);

// Decisão da Rayane (03/12/2026): comparar com o ano anterior ao do filtro.
// Sem ele (filtro em 2010, o início da série), a frase some.
const comparacaoSentence = (data: PibPanelData) => {
  const anterior = pontoDoAno(data, data.filters.ano - 1);

  return anterior
    ? ` Em ${anterior.ano} (ano anterior), o PIB havia sido de ${formatReaisMil(anterior.pib)}.`
    : "";
};

const panoramaBlock = (
  input: PibAnaliseInput,
  atual: PibYearPoint,
): PanelAnalysisBlock => ({
  title: "Panorama",
  text:
    `Em ${atual.ano}, o Produto Interno Bruto (PIB) ${describeLugar(input)} foi de ${formatReaisMil(atual.pib)}, e o PIB per capita, de R$ ${formatNumber(atual.perCapita, 2)}.` +
    comparacaoSentence(input.data),
});

// O parêntese só aparece quando o IBGE ainda não publicou o VAB do ano do
// filtro e o texto usa o último ano publicado.
const vabSentence = ({ ano, vab }: PibComposicao, anoFiltro: number) => {
  const nota = ano === anoFiltro ? "" : " (último ano com VAB)";

  return `Na composição setorial de ${ano}${nota}, o Valor Adicionado Bruto (VAB) foi de ${formatMil(vab.agropecuaria)} na agropecuária, ${formatMil(vab.industria)} na indústria, ${formatMil(vab.servicos)} nos serviços e ${formatMil(vab.admPublica)} na administração pública.`;
};

// Até três atividades, do maior VAB para o menor; com menos, a frase encurta.
const atividadesSentence = ([maior, ...seguintes]: string[]) => {
  if (!maior) return null;
  const emSeguida = seguintes.length
    ? `; em seguida, ${seguintes.join(" e ")}`
    : "";

  return `Atividade com maior VAB: ${maior}${emSeguida}.`;
};

const AVISO_PER_CAPITA =
  "O PIB per capita expressa uma média da produção por habitante, sem mostrar como a renda se distribui entre as pessoas.";

const composicaoBlock = ({ filters, composicao }: PibPanelData) => ({
  title: "Composição setorial",
  text: [
    composicao && vabSentence(composicao, filters.ano),
    composicao && atividadesSentence(composicao.atividades),
    AVISO_PER_CAPITA,
  ]
    .filter(Boolean)
    .join(" "),
});

/**
 * Texto do "Veja análise" do PIB (modelo do time de dados, 03/12/2026): o PIB
 * e o per capita do ano, a comparação com o ano anterior, o VAB por setor e
 * as atividades de maior VAB. Null sem PIB no recorte e ano.
 *
 * @example buildPibAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildPibAnalise = (
  input: PibAnaliseInput,
): PanelAnalysis | null => {
  const { filters } = input.data;
  const atual = pontoDoAno(input.data, filters.ano);

  if (!atual || atual.pib <= 0) return null;

  return {
    blocks: [panoramaBlock(input, atual), composicaoBlock(input.data)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
