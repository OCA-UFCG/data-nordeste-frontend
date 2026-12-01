import { formatNumber, formatPercent } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type {
  CisternasAno,
  CisternasPanelData,
  CisternasResumo,
  CisternasUsos,
} from "@/features/panels/cisternas/cisternasPanel";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type CisternasAnaliseInput = {
  data: CisternasPanelData;
  place: string;
  placeFull: string;
};

type CisternasUso = keyof CisternasUsos;

const USO_LABELS: Record<CisternasUso, string> = {
  abastecimento: "abastecimento humano (1ª água)",
  producao: "irrigação e dessedentação de animais (2ª água)",
  escolares: "atividades escolares",
};

// A view tem 2010 e 2020 a 2026 (CISTERNAS_YEAR_RANGE); 2020 é o marco que o
// texto do protótipo cita entre o início da série e o ano escolhido.
const ANO_INTERMEDIARIO = 2020;

// Precisão do prototipo ("1,28 milhão", "356 mil"), diferente da de
// `formatPessoasExtenso` (1 casa), que o painel de analfabetismo usa.
const formatExtenso = (value: number): string => {
  if (value >= 2e6) return `${formatNumber(value / 1e6, 2)} milhões`;
  if (value >= 1e6) return `${formatNumber(value / 1e6, 2)} milhão`;
  if (value >= 1e3) return `${formatNumber(Math.round(value / 1e3))} mil`;

  return formatNumber(value);
};

// Empate: a ordem de USO_LABELS decide, como a ordem em que os usos aparecem.
const largestUso = (resumo: CisternasResumo): CisternasUso =>
  (Object.keys(USO_LABELS) as CisternasUso[]).reduce(
    (best, uso) => (resumo[uso] > resumo[best] ? uso : best),
    "abastecimento",
  );

const panoramaBlock = (
  resumo: CisternasResumo,
  place: string,
): PanelAnalysisBlock => {
  const uso = largestUso(resumo);
  const share = formatPercent((resumo[uso] / resumo.total) * 100);

  return {
    title: "Panorama",
    text: `O recorte selecionado (${place}) soma ${formatExtenso(resumo.total)} de cisternas entregues. A maior parte, ${share}, é para ${USO_LABELS[uso]}.`,
  };
};

// Pontos da evolução: o primeiro ano, 2020 quando a série o tem e o ano escolhido.
// Set tira a repetição quando 2020 é o próprio primeiro ou o escolhido.
const evolucaoPoints = (serie: CisternasAno[], ano: number): CisternasAno[] => {
  const first = serie[0].ano;
  const years = serie.some((item) => item.ano === ANO_INTERMEDIARIO)
    ? [first, ANO_INTERMEDIARIO, ano]
    : [first, ano];

  return [...new Set(years)]
    .map((year) => serie.find((item) => item.ano === year))
    .filter((item): item is CisternasAno => item !== undefined);
};

// Com dois pontos, o texto é só "passou de … para …"; com mais, o último vira
// "e chegou a …".
const evolucaoPhrase = (points: CisternasAno[]): string =>
  points
    .slice(1)
    .map((item, index, later) => {
      const connector =
        index === later.length - 1 && later.length > 1 ? "e chegou a" : "para";

      return `${connector} ${formatExtenso(item.total)} em ${item.ano}`;
    })
    .join(" ");

const evolucaoBlock = (
  serie: CisternasAno[],
  ano: number,
): PanelAnalysisBlock | null => {
  if (serie.length < 2) return null;

  const points = evolucaoPoints(serie, ano);
  const [start] = points;

  return {
    title: "Evolução",
    text: `O total acumulado passou de ${formatExtenso(start.total)} em ${start.ano} ${evolucaoPhrase(points)}.`,
  };
};

/**
 * Texto do "Veja análise" do painel de cisternas (`ciText()` do protótipo):
 * o panorama dos usos no recorte e a evolução do total até o ano escolhido.
 * Null sem cisterna no recorte.
 *
 * @example buildCisternasAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildCisternasAnalise = ({
  data,
  place,
  placeFull,
}: CisternasAnaliseInput): PanelAnalysis | null => {
  const { resumo, serie, filters } = data;

  if (!resumo || resumo.total === 0) return null;

  const blocks = [panoramaBlock(resumo, place)];
  const evolucao = evolucaoBlock(serie, filters.ano);

  if (evolucao) blocks.push(evolucao);

  return {
    blocks,
    footnote: `Texto gerado conforme os filtros aplicados: ${placeFull} · ${filters.ano}.`,
  };
};
