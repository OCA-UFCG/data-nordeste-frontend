import { formatNumber } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type {
  CisternasPanelData,
  CisternasResumoRecorte,
} from "@/features/panels/cisternas/cisternasPanel";
import { cisternasMesParcial } from "@/features/panels/cisternas/cisternasReferencia";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type CisternasAnaliseInput = {
  data: CisternasPanelData;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo do time de dados (03/12/2026) foi escrito para um
// município ("em $nm_mun ($sigla_uf)"). Em recortes maiores, "no recorte
// selecionado (Nordeste)" evita errar a preposição de cada área e estado, como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: CisternasAnaliseInput): string =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

// Os valores são estoque acumulado. No ano em curso a carga vai só até o último
// mês carregado (abril de 2026 no gamma em 03/12/2026), e "Até 2026" diria
// que o ano está completo.
const describeAte = ({
  filters,
  mesReferencia,
}: CisternasPanelData): string => {
  const mes = cisternasMesParcial(mesReferencia);

  return mes ? `Até ${mes} de ${filters.ano}` : `Até ${filters.ano}`;
};

const usosBlock = (
  input: CisternasAnaliseInput,
  resumo: CisternasResumoRecorte,
): PanelAnalysisBlock => ({
  title: "Panorama",
  text:
    `${describeAte(input.data)}, o número acumulado de cisternas e outras tecnologias sociais de acesso à água para consumo humano (1ª água) ${describeLugar(input)} foi de ${formatNumber(resumo.abastecimento)}, sendo ${formatNumber(resumo.abastecimentoMds)} implementadas pelo MDS e ${formatNumber(resumo.abastecimentoOutros)} por parceiros. ` +
    `O número de tecnologias para produção de alimentos e dessedentação animal (2ª água) foi de ${formatNumber(resumo.producao)}, e o de cisternas em escolas públicas rurais, de ${formatNumber(resumo.escolares)}.`,
});

const totalBlock = (resumo: CisternasResumoRecorte): PanelAnalysisBlock => ({
  title: "Total acumulado",
  text: `No total, o número acumulado de tecnologias sociais de acesso à água foi de ${formatNumber(resumo.total)}.`,
});

/**
 * Texto do "Veja análise" do painel de cisternas (modelo do time de dados,
 * 03/12/2026, view `hidr_cisternas.view_cisternas_todos_anos`): a 1ª água por
 * quem implementou, a 2ª água, as escolas e o total acumulado até o ano.
 * Null sem cisterna no recorte.
 *
 * @example buildCisternasAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[1].title // "Total acumulado"
 */
export const buildCisternasAnalise = (
  input: CisternasAnaliseInput,
): PanelAnalysis | null => {
  const { resumo, filters } = input.data;

  if (!resumo) return null;

  return {
    blocks: [usosBlock(input, resumo), totalBlock(resumo)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
