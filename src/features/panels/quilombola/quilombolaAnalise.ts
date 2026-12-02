import { formatPercent, formatPessoas } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type {
  QuilombolaPanelData,
  QuilombolaResumo,
} from "@/features/panels/quilombola/quilombolaPanel";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type QuilombolaAnaliseInput = {
  data: QuilombolaPanelData;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo do time de dados (02/12/2026) foi escrito para um
// município. Em recortes maiores, "do recorte selecionado (Nordeste)" evita
// errar o artigo de cada área e estado ("do Nordeste", "da Bahia"), como no
// Analfabetismo e nas Cisternas. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: QuilombolaAnaliseInput) =>
  data.filters.mun?.length === 1
    ? { sujeito: `de ${place}`, total: "do município" }
    : { sujeito: `do recorte selecionado (${place})`, total: "do recorte" };

// Duas casas, como a `porcentagem_populacao_quilombola` da view: com uma, um
// município de 0,04% apareceria como 0,0%.
const percentualQuilombola = ({
  populacao,
  populacaoGeral,
}: QuilombolaResumo) =>
  populacaoGeral > 0 ? (populacao / populacaoGeral) * 100 : null;

const panoramaBlock = (
  input: QuilombolaAnaliseInput,
  resumo: QuilombolaResumo,
): PanelAnalysisBlock => {
  const lugar = describeLugar(input);
  const percentual = percentualQuilombola(resumo);
  const share =
    percentual === null
      ? ""
      : `, o que corresponde a ${formatPercent(percentual, 2)} da população total ${lugar.total} (${formatPessoas(resumo.populacaoGeral)})`;

  return {
    title: "Panorama",
    text: `No Censo de ${input.data.filters.ano}, a população quilombola ${lugar.sujeito} foi de ${formatPessoas(resumo.populacao)}${share}.`,
  };
};

// WARNING: em 17 municípios a fonte traz "em" e "fora do território" zerados
// com população quilombola (ver quilombolaPanel.ts). Com os dois zerados, a
// frase diria "0 dentro e 0 fora"; ela some até a correção na fonte.
const localizacaoSentence = ({
  emTerritorio,
  foraTerritorio,
}: QuilombolaResumo): string | null =>
  emTerritorio + foraTerritorio > 0
    ? `Quanto à localização, o número de quilombolas residentes em territórios quilombolas foi de ${formatPessoas(emTerritorio)}, e fora deles, de ${formatPessoas(foraTerritorio)}.`
    : null;

const territorioSexoBlock = (resumo: QuilombolaResumo): PanelAnalysisBlock => {
  const sexo = `Por sexo, o número de mulheres foi de ${formatPessoas(resumo.mulheres)}, e o de homens, de ${formatPessoas(resumo.homens)}.`;
  const localizacao = localizacaoSentence(resumo);

  return {
    title: "Território e sexo",
    text: localizacao ? `${localizacao} ${sexo}` : sexo,
  };
};

/**
 * Texto do "Veja análise" da população quilombola (modelo do time de dados,
 * 02/12/2026): o total e o percentual sobre a população, a residência em
 * território e a divisão por sexo. Null sem pessoa quilombola no recorte.
 *
 * @example buildQuilombolaAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildQuilombolaAnalise = (
  input: QuilombolaAnaliseInput,
): PanelAnalysis | null => {
  const { resumo, filters } = input.data;

  if (!resumo) return null;

  return {
    blocks: [panoramaBlock(input, resumo), territorioSexoBlock(resumo)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
