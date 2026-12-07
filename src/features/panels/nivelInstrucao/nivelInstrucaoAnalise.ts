import { formatPessoasExtenso } from "@/features/panels/analfabetismo/analfabetismoFormat";
import { formatPctCurto } from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";
import type {
  NivelInstrucaoGeralData,
  NivelTotal,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import type { NivelResumo } from "@/features/panels/nivelInstrucao/nivelInstrucaoNivel";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import { formatPessoas } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// O nome curto do recorte vai no meio da frase; o completo, no rodapé.
type NivelAnaliseInput<Data> = { data: Data; place: string; placeFull: string };

export type NivelGeralAnaliseInput = NivelAnaliseInput<NivelInstrucaoGeralData>;
export type NivelSuperiorAnaliseInput =
  NivelAnaliseInput<NivelInstrucaoSuperiorData>;

// O que as frases das duas abas leem: o lugar e os filtros.
type AnalisePlace = NivelAnaliseInput<{ filters: TerritorialFilters }>;

// INTENTIONAL: o protótipo (`niText`) fala "do Nordeste". Como no
// analfabetismo, recortes maiores que um município viram "do recorte
// selecionado (Nordeste)", para não errar o artigo de cada área e estado.
const isOneMunicipio = (filters: TerritorialFilters) =>
  filters.mun?.length === 1;

const describeDe = ({ data, place }: AnalisePlace) =>
  isOneMunicipio(data.filters)
    ? `de ${place}`
    : `do recorte selecionado (${place})`;

const describeSujeito = ({ data, place }: AnalisePlace) =>
  isOneMunicipio(data.filters) ? place : `o recorte selecionado (${place})`;

const footnote = ({ data, placeFull }: AnalisePlace) =>
  `Texto gerado conforme os filtros aplicados: ${placeFull} · ${data.filters.ano}.`;

const pctDe = (niveis: NivelTotal[], key: NivelKey) =>
  formatPctCurto(niveis.find((nivel) => nivel.key === key)?.pct ?? 0);

const geralPanoramaBlock = (
  input: NivelGeralAnaliseInput,
): PanelAnalysisBlock => {
  const { niveis, filters } = input.data;

  return {
    title: "Panorama",
    text:
      `Em ${filters.ano}, ${pctDe(niveis, "sem")} dos adultos ${describeDe(input)} não tinham concluído o ensino fundamental. ` +
      `Outros ${pctDe(niveis, "medio")} tinham o ensino médio completo e ${pctDe(niveis, "sup")}, o superior.`,
  };
};

const superiorDoSexo = ({ sexo }: NivelInstrucaoGeralData, nome: string) =>
  sexo.find((item) => item.sexo === nome)?.niveis.sup;

// Sem as duas linhas (um recorte sem homens ou sem mulheres), o bloco some.
const sexoBlock = (
  data: NivelInstrucaoGeralData,
): PanelAnalysisBlock | null => {
  const mulheres = superiorDoSexo(data, "Mulheres");
  const homens = superiorDoSexo(data, "Homens");

  if (mulheres === undefined || homens === undefined) return null;

  return {
    title: "Mulheres e homens",
    text: `As mulheres eram ${formatPessoasExtenso(mulheres)} entre os adultos com superior completo, contra ${formatPessoasExtenso(homens)} de homens.`,
  };
};

/**
 * "Veja análise" da aba Geral (`niText` do protótipo): a parte dos adultos
 * sem o fundamental, com o médio e com o superior, e mulheres e homens com
 * superior completo. Null sem adultos no recorte, quando o painel mostra o
 * aviso.
 *
 * @example buildNivelGeralAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildNivelGeralAnalise = (
  input: NivelGeralAnaliseInput,
): PanelAnalysis | null => {
  if (!input.data.niveis.length) return null;
  const sexo = sexoBlock(input.data);

  return {
    blocks: [geralPanoramaBlock(input), ...(sexo ? [sexo] : [])],
    footnote: footnote(input),
  };
};

const superiorPanoramaBlock = (
  input: NivelSuperiorAnaliseInput,
  resumo: NivelResumo,
): PanelAnalysisBlock => ({
  title: "Panorama",
  text: `Em ${input.data.filters.ano}, ${describeSujeito(input)} tinha ${formatPessoas(resumo.adultos)} adultos com ensino superior completo, ou ${formatPctCurto(resumo.pct)} do total.`,
});

// Só os censos anteriores ao Ano do filtro: em 2010, só 2000; em 2000, o bloco
// some.
const evolucaoBlock = ({
  serie,
  filters,
}: NivelInstrucaoSuperiorData): PanelAnalysisBlock | null => {
  const anteriores = serie
    .filter((point) => point.ano < filters.ano)
    .map(({ ano, adultos }) => `${formatPessoasExtenso(adultos)} em ${ano}`);

  if (!anteriores.length) return null;

  return { title: "Evolução", text: `Eram ${anteriores.join(" e ")}.` };
};

/**
 * "Veja análise" da aba Ensino Superior (`niText` do protótipo): adultos com
 * superior completo e a parte deles no total, e quantos eram nos censos
 * anteriores. Null sem adultos no recorte.
 *
 * @example buildNivelSuperiorAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[1].text // "Eram 780,0 mil em 2000 e 2,0 milhões em 2010."
 */
export const buildNivelSuperiorAnalise = (
  input: NivelSuperiorAnaliseInput,
): PanelAnalysis | null => {
  const { resumo } = input.data;

  if (!resumo) return null;
  const evolucao = evolucaoBlock(input.data);

  return {
    blocks: [
      superiorPanoramaBlock(input, resumo),
      ...(evolucao ? [evolucao] : []),
    ],
    footnote: footnote(input),
  };
};
