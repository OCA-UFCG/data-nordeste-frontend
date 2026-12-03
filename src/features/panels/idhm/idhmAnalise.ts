import { formatNumber, formatReais } from "@/features/panels/format";
import { formatGini } from "@/features/panels/idhm/idhmFormat";
import type {
  IdhmIndicadores,
  IdhmPanelData,
  IdhmPonto,
} from "@/features/panels/idhm/idhmPanel";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados e o nome do município com a UF
// ("Recife (PE)"). O mesmo nome vai no rodapé: o painel não tem filtro de
// Área, e a UF já está no nome.
type IdhmAnaliseInput = {
  data: IdhmPanelData;
  place: string;
};

// INTENTIONAL: três casas no texto, como o Atlas e o modelo do time de dados
// (03/12/2026), e como o "Veja análise" do IDH. Os cards mostram duas
// (IDHM_DIGITS, PR #458).
const formatIndice = (value: number): string => formatNumber(value, 3);

type IdhmComponentes = Pick<
  IdhmIndicadores,
  "renda" | "longevidade" | "educacao"
>;

const componentesSentence = ({
  renda,
  longevidade,
  educacao,
}: IdhmComponentes): string | null => {
  if (renda === null || longevidade === null || educacao === null) return null;

  return `Entre os componentes, o índice foi de ${formatIndice(renda)} na renda, de ${formatIndice(longevidade)} na longevidade e de ${formatIndice(educacao)} na educação.`;
};

// O início da série é o primeiro Censo do município (1991 nos 2.074, gamma
// 03/12/2026). Com o próprio 1991 no filtro, a frase repetiria o mesmo número.
const inicioSentence = (serie: IdhmPonto[], ano: number): string | null => {
  const [inicio] = serie;

  if (!inicio || inicio.ano >= ano) return null;

  return `Em ${inicio.ano} (início da série), o IDHM havia sido de ${formatIndice(inicio.idhm)}.`;
};

const panoramaBlock = (
  { data, place }: IdhmAnaliseInput,
  idhm: number,
): PanelAnalysisBlock => {
  const { indicadores, serie, filters } = data;
  const sentences = [
    `O Índice de Desenvolvimento Humano Municipal (IDHM) de ${place} foi de ${formatIndice(idhm)} em ${filters.ano}.`,
    indicadores && componentesSentence(indicadores),
    inicioSentence(serie, filters.ano),
  ];

  return {
    title: "Panorama",
    text: sentences.filter(Boolean).join(" "),
  };
};

const desigualdadeBlock = (
  { gini, rendaPerCapita }: IdhmIndicadores,
  ano: number,
): PanelAnalysisBlock | null => {
  if (gini === null || rendaPerCapita === null) return null;

  return {
    title: "Desigualdade e renda",
    text: `Complementarmente, o Índice de Gini, que permite avaliar o grau de desigualdade na distribuição da renda, foi de ${formatGini(gini)} em ${ano}, e a renda per capita, de ${formatReais(rendaPerCapita)}. Quanto mais próximo de 1, maior a concentração de renda.`,
  };
};

/**
 * Texto do "Veja análise" do IDHM (modelo do time de dados, 03/12/2026, view
 * `des_idhm.vw_idhm`): o IDHM do município no Censo, os três componentes, o
 * valor no início da série, o Gini e a renda per capita. Null sem IDHM.
 *
 * @example buildIdhmAnalise({ data, place: "Recife (PE)" })?.blocks[0].title // "Panorama"
 */
export const buildIdhmAnalise = (
  input: IdhmAnaliseInput,
): PanelAnalysis | null => {
  const { indicadores, filters } = input.data;

  if (indicadores?.idhm == null) return null;

  const desigualdade = desigualdadeBlock(indicadores, filters.ano);
  const panorama = panoramaBlock(input, indicadores.idhm);

  return {
    blocks: desigualdade ? [panorama, desigualdade] : [panorama],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.place} · ${filters.ano}.`,
  };
};
