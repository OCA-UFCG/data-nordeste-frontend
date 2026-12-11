import type { ChartPoint } from "@/features/panels/chartOptions";
import { getBucket } from "@/features/panels/choropleth";
import {
  DEMOGRAFIA_PORTES,
  type CorRacaAno,
  type DemografiaPanelData,
  type DemografiaPorte,
  type MunicipioPoint,
} from "@/features/panels/demografia/demografiaPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

/**
 * Participação de uma parte no total, com uma casa ("51,7%").
 *
 * @example formatShare(28_240_713, 54_658_515) // "51,7%"
 */
export const formatShare = (value: number, total: number): string =>
  formatPercent(total ? (100 * value) / total : 0);

const variacoes = (corRaca: ChartPoint[], anterior: ChartPoint[]) =>
  corRaca
    .map((item) => {
      const antes = anterior.find((prev) => prev.label === item.label)?.value;

      return antes
        ? { label: item.label, pct: (100 * (item.value - antes)) / antes }
        : null;
    })
    .filter((item) => item !== null)
    .sort((a, b) => b.pct - a.pct);

const comparacao = (corRaca: ChartPoint[], anterior: CorRacaAno | null) => {
  if (!anterior) return "Não há ano anterior para comparação.";
  const lista = variacoes(corRaca, anterior.corRaca);
  const alta = lista[0];
  const queda = lista[lista.length - 1];

  if (!alta || alta.pct <= 0) return null;
  const aumento = `Em comparação com ${anterior.ano}, houve um aumento de ${formatPercent(alta.pct)} na cor ou raça ${alta.label}.`;

  return queda.pct < 0
    ? `${aumento} Enquanto ${queda.label} apresentou uma redução de ${formatPercent(-queda.pct)}.`
    : aumento;
};

/**
 * "Distribuição por cor ou raça" da Análise descritiva do Power BI: as duas
 * maiores (sobre quem declarou) e a maior alta e queda desde o censo anterior.
 *
 * @example describeCorRaca(corRaca, { ano: 2010, corRaca: anterior }) // ["A população se autodeclara majoritariamente Parda (59,6%), seguida por Branca (26,7%).", "Em comparação com 2010, ..."]
 */
export const describeCorRaca = (
  corRaca: ChartPoint[],
  anterior: CorRacaAno | null,
): string[] => {
  const total = corRaca.reduce((sum, item) => sum + item.value, 0);
  const [primeira, segunda] = [...corRaca].sort((a, b) => b.value - a.value);

  if (!total || !segunda) return [];
  const share = (item: ChartPoint) => formatShare(item.value, total);
  const linhas = [
    `A população se autodeclara majoritariamente ${primeira.label} (${share(primeira)}), seguida por ${segunda.label} (${share(segunda)}).`,
    comparacao(corRaca, anterior),
  ];

  return linhas.filter((linha) => linha !== null);
};

export type PorteGrupo = { porte: DemografiaPorte; codes: string[] };

/**
 * Os municípios da lista separados por porte, na ordem da legenda.
 *
 * @example municipiosPorPorte(lista)[2].codes.length // 64 (Grande, Nordeste 2022)
 */
export const municipiosPorPorte = (
  municipios: MunicipioPoint[],
): PorteGrupo[] =>
  DEMOGRAFIA_PORTES.map((porte) => ({
    porte,
    codes: municipios
      .filter((item) => getBucket(DEMOGRAFIA_PORTES, item.value) === porte)
      .map((item) => item.code),
  }));

// O que o texto precisa saber: os dados, o nome curto do lugar (no meio da
// frase) e o completo (no rodapé).
type DemografiaAnaliseInput = {
  data: Pick<DemografiaPanelData, "serie" | "censosIncompletos" | "filters">;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo do time de dados (04/12/2026) traz os anos no nome
// das colunas (populacao_total_2000, _2010, _2022), então o texto não segue o
// filtro de Ano: são sempre os três censos.
const CENSO_ATUAL = 2022;
const CENSOS_ANTERIORES = [2010, 2000] as const;

type CensoPopulacao = { ano: number; populacao: number };

// Some o censo que falta ou que não tem todos os municípios do recorte
// (`censosIncompletos`): a soma ficaria subestimada (nota do modelo).
const findCenso = (
  { serie, censosIncompletos }: DemografiaAnaliseInput["data"],
  ano: number,
): CensoPopulacao | null => {
  const populacao = serie.find((point) => point.label === String(ano))?.value;

  if (!populacao || censosIncompletos.includes(ano)) return null;

  return { ano, populacao };
};

// INTENTIONAL: como no Quilombola, "do recorte selecionado (Nordeste)" fora de
// um município evita errar o artigo de cada área e estado.
const describeSujeito = ({ data, place }: DemografiaAnaliseInput) =>
  data.filters.mun?.length === 1
    ? `de ${place}`
    : `do recorte selecionado (${place})`;

const anterioresSentence = (anteriores: CensoPopulacao[]): string | null => {
  const totais = anteriores.map(
    ({ ano, populacao }) => `de ${formatNumber(populacao)} em ${ano}`,
  );

  if (!totais.length) return null;
  if (totais.length === 1)
    return `No censo anterior, o total registrado foi ${totais[0]}.`;

  return `Nos censos anteriores, o total registrado foi ${totais.join(" e ")}.`;
};

// Sem o Censo de 2000 no recorte, "três censos" e "duas décadas" ficariam
// errados: são dois censos, de 2010 a 2022.
const trajetoriaBlock = (censos: number): PanelAnalysisBlock | null => {
  if (censos < 2) return null;
  const periodo =
    censos === 3
      ? "Os três censos permitem acompanhar a trajetória da população residente ao longo de duas décadas"
      : "Os dois censos permitem acompanhar a trajetória da população residente ao longo de pouco mais de uma década";

  return {
    title: "Trajetória da população",
    text: `${periodo}, constituindo uma das bases de informação para o planejamento de serviços e de políticas públicas.`,
  };
};

/**
 * Texto do "Veja análise" do perfil demográfico (modelo do time de dados,
 * 04/12/2026, view `dem_demografia.vw_demografia_geral`): a população residente
 * nos censos de 2022, 2010 e 2000. Null sem população em 2022.
 *
 * @example buildDemografiaAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildDemografiaAnalise = (
  input: DemografiaAnaliseInput,
): PanelAnalysis | null => {
  const atual = findCenso(input.data, CENSO_ATUAL);

  if (!atual) return null;
  const anteriores = CENSOS_ANTERIORES.map((ano) =>
    findCenso(input.data, ano),
  ).filter((censo) => censo !== null);
  const panorama = [
    `No Censo de ${CENSO_ATUAL}, a população residente ${describeSujeito(input)} foi de ${formatNumber(atual.populacao)}.`,
    anterioresSentence(anteriores),
  ];
  const trajetoria = trajetoriaBlock(anteriores.length + 1);
  const blocks: PanelAnalysisBlock[] = [
    { title: "Panorama", text: panorama.filter(Boolean).join(" ") },
  ];

  return {
    blocks: trajetoria ? [...blocks, trajetoria] : blocks,

    // Sem o ano: o texto não segue o filtro de Ano (ver CENSO_ATUAL).
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull}.`,
  };
};
