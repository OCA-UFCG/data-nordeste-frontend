import type {
  AlfabetizacaoContagem,
  AlfabetizacaoPanelData,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type AlfabetizacaoQuilombolaInput = {
  data: AlfabetizacaoPanelData;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo do time de dados (02/12/2026) foi escrito para um
// município. Em recortes maiores, "o recorte selecionado (Nordeste)" evita
// errar o artigo de cada área e estado, como na População quilombola.
// Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: AlfabetizacaoQuilombolaInput) =>
  data.filters.mun?.length === 1
    ? { sujeito: place, geral: "do município" }
    : { sujeito: `o recorte selecionado (${place})`, geral: "do recorte" };

// Duas casas, como as colunas `porcentagem_*` da view; sai das contagens
// para valer em qualquer recorte (a porcentagem de um município não se soma).
const percentual = (parte: number, total: number) =>
  formatPercent((parte / total) * 100, 2);

const panoramaBlock = (
  input: AlfabetizacaoQuilombolaInput,
  grupo: AlfabetizacaoContagem,
): PanelAnalysisBlock => {
  const { sujeito } = describeLugar(input);
  const { populacao, alfabetizados, naoAlfabetizados } = grupo;

  return {
    title: "Panorama",
    text: `No Censo de ${input.data.filters.ano}, ${sujeito} registrou ${formatNumber(populacao)} como total de quilombolas com 15 anos ou mais. A taxa de alfabetização desse grupo foi de ${percentual(alfabetizados, populacao)} (total: ${formatNumber(alfabetizados)}), e a parcela não alfabetizada, de ${percentual(naoAlfabetizados, populacao)} (total: ${formatNumber(naoAlfabetizados)}).`,
  };
};

// Sem população geral no recorte, a frase da comparação some.
const geralSentence = (input: AlfabetizacaoQuilombolaInput) => {
  const { populacao, alfabetizados } = input.data.geral;

  if (populacao <= 0) return null;

  return `Na população geral ${describeLugar(input).geral} com 15 anos ou mais, a taxa de alfabetização foi de ${percentual(alfabetizados, populacao)}.`;
};

const sexoBlock = (input: AlfabetizacaoQuilombolaInput): PanelAnalysisBlock => {
  const { mulheres, homens } = input.data.alfabetizadosPorSexo;
  const sexo = `Por sexo, o número de quilombolas alfabetizados foi de ${formatNumber(mulheres)} entre as mulheres e de ${formatNumber(homens)} entre os homens.`;
  const geral = geralSentence(input);

  return {
    title: "Sexo e população geral",
    text: geral ? `${sexo} ${geral}` : sexo,
  };
};

/**
 * Texto do "Veja análise" da alfabetização quilombola (modelo do time de
 * dados, 02/12/2026): quilombolas de 15 anos ou mais, alfabetizados e não
 * alfabetizados, alfabetizados por sexo e a taxa da população geral. Null sem
 * quilombola de 15 anos ou mais no recorte. O painel indígena segue com
 * `buildAlfabetizacaoAnalise` até chegar o modelo dele.
 *
 * @example buildAlfabetizacaoQuilombolaAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildAlfabetizacaoQuilombolaAnalise = (
  input: AlfabetizacaoQuilombolaInput,
): PanelAnalysis | null => {
  const { grupo, filters } = input.data;

  if (grupo.populacao <= 0) return null;

  return {
    blocks: [panoramaBlock(input, grupo), sexoBlock(input)],
    footnote: `Texto gerado conforme os filtros: ${input.placeFull} · Censo ${filters.ano}.`,
  };
};
