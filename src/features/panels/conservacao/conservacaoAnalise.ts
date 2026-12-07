import { describeConservacaoPlaceYear } from "@/features/panels/conservacao/conservacaoPlace";
import type {
  ConservacaoPanelData,
  ConservacaoResumo,
} from "@/features/panels/conservacao/conservacaoPanel";
import { formatNumber } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type ConservacaoAnaliseInput = {
  data: Pick<
    ConservacaoPanelData,
    "resumo" | "filters" | "manejo" | "plano" | "nomes"
  >;
  place: string;
  placeFull: string;
};

// "A, B e C", como o exemplo do modelo.
const NOMES_FORMAT = new Intl.ListFormat("pt-BR", {
  style: "long",
  type: "conjunction",
});

// INTENTIONAL: o modelo do time de dados (06/12/2026) foi escrito para um
// município ("com área em $mun_uf"). Em recortes maiores, "no recorte
// selecionado (Nordeste)" evita errar a preposição de cada área e estado, como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: ConservacaoAnaliseInput): string =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

// "4 (A, B, C e D)" com um município; só "833" sem a lista (ver `nomes`).
const describeTotal = (resumo: ConservacaoResumo, nomes: string[]): string =>
  nomes.length
    ? `${formatNumber(resumo.total)} (${NOMES_FORMAT.format(nomes)})`
    : formatNumber(resumo.total);

const panoramaBlock = (
  input: ConservacaoAnaliseInput,
  resumo: ConservacaoResumo,
): PanelAnalysisBlock => {
  const { manejo, nomes } = input.data;

  return {
    title: "Panorama",
    text:
      `Número de unidades de conservação com área ${describeLugar(input)}: ${describeTotal(resumo, nomes)}. ` +
      `Por grupo de manejo, o número foi de ${formatNumber(manejo.sustentavel)} em uso sustentável e de ${formatNumber(manejo.integral)} em proteção integral.`,
  };
};

const planoBlock = ({
  plano,
}: ConservacaoAnaliseInput["data"]): PanelAnalysisBlock => ({
  title: "Plano de manejo",
  text: `Quanto ao plano de manejo, o número de unidades foi de ${formatNumber(plano.sim)} com plano, ${formatNumber(plano.nao)} sem plano e ${formatNumber(plano.semInfo)} sem informação no cadastro.`,
});

// "Nordeste · todos os anos", mais a Esfera quando escolhida.
const describeFiltros = ({ data, placeFull }: ConservacaoAnaliseInput) => {
  const lugarAno = describeConservacaoPlaceYear(placeFull, data.filters.anos);

  return data.filters.esfera
    ? `${lugarAno} · Esfera: ${data.filters.esfera}`
    : lugarAno;
};

/**
 * Texto do "Veja análise" do painel de Unidades de Conservação (modelo do time
 * de dados, 06/12/2026, view `meio_ucs.vw_ucs`): número de UCs com área no
 * recorte (com os nomes, se for um município), por grupo de manejo e por
 * plano de manejo. Null sem UC no recorte.
 *
 * @example buildConservacaoAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildConservacaoAnalise = (
  input: ConservacaoAnaliseInput,
): PanelAnalysis | null => {
  const { resumo } = input.data;

  if (!resumo) return null;

  return {
    blocks: [panoramaBlock(input, resumo), planoBlock(input.data)],
    footnote: `Texto gerado conforme os filtros aplicados: ${describeFiltros(input)}.`,
  };
};
