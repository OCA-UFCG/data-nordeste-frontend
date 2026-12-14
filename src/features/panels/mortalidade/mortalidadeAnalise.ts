import { formatTaxaMortalidade } from "@/features/panels/mortalidade/mortalidadeFormat";
import type {
  MortalidadeAno,
  MortalidadePanelData,
  MortalidadeResumo,
} from "@/features/panels/mortalidade/mortalidadePanel";
import { formatNumber } from "@/features/panels/format";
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

// INTENTIONAL: como nos outros painéis, "no recorte selecionado (Nordeste)"
// fora de um município evita errar a preposição de cada área e estado.
const describeLugar = ({ data, place }: MortalidadeAnaliseInput) =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

// A taxa sai das somas do recorte (`taxaMortalidadeInfantil`), nunca da média
// das taxas municipais, como pede a nota do modelo.
const taxaPorMil = ({ taxa }: MortalidadeResumo) =>
  taxa === null
    ? null
    : `${formatTaxaMortalidade(taxa)} por mil nascidos vivos`;

const panoramaBlock = (
  input: MortalidadeAnaliseInput,
  resumo: MortalidadeResumo,
): PanelAnalysisBlock => {
  const taxa = taxaPorMil(resumo);
  const sentences = [
    `Em ${input.data.filters.ano}, o número de nascidos vivos ${describeLugar(input)} foi de ${formatNumber(resumo.nascidos)}, e o de óbitos infantis (menores de 1 ano), de ${formatNumber(resumo.obitos)}.`,
    taxa && `A taxa de mortalidade infantil correspondente foi de ${taxa}.`,
  ];

  return { title: "Panorama", text: sentences.filter(Boolean).join(" ") };
};

// O início da série é o primeiro ano com nascidos vivos (2010 em todo o
// recorte, gamma 04/12/2026). Com o próprio 2010 no filtro, a frase repetiria
// a anterior, como no IDH e no IDHM.
const inicioDaSerie = ({ serie, filters }: MortalidadePanelData) =>
  serie.find((ponto) => ponto.nascidos > 0 && ponto.ano < filters.ano) ?? null;

// Revisão de conteúdo (11/12): "Cenário em 2010", não "Início da série",
// porque a série do DATASUS não tem 2011 a 2019 e "início" sugeria uma
// sequência contínua. O ano vem do dado, não de um literal.
const inicioBlock = (inicio: MortalidadeAno): PanelAnalysisBlock => {
  const taxa = taxaPorMil(inicio);

  return {
    title: `Cenário em ${inicio.ano}`,
    text: `Em ${inicio.ano}, o número de nascidos vivos havia sido de ${formatNumber(inicio.nascidos)}, e o de óbitos infantis, de ${formatNumber(inicio.obitos)}${taxa ? `, com taxa de ${taxa}` : ""}.`,
  };
};

/**
 * Texto do "Veja análise" do painel de mortalidade infantil (modelo do time
 * de dados, 04/12/2026, view `sau_mortalidade.vw_mortalidade`): nascidos
 * vivos, óbitos infantis e a taxa no ano escolhido e em 2010, o primeiro
 * ano da série. Null sem nascido vivo no recorte, quando o painel mostra o aviso.
 *
 * @example buildMortalidadeAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildMortalidadeAnalise = (
  input: MortalidadeAnaliseInput,
): PanelAnalysis | null => {
  const { resumo } = input.data;

  if (!resumo) return null;
  const inicio = inicioDaSerie(input.data);
  const panorama = panoramaBlock(input, resumo);

  return {
    blocks: inicio ? [panorama, inicioBlock(inicio)] : [panorama],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${input.data.filters.ano}.`,
  };
};
