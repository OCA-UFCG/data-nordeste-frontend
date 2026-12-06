import { formatNumber, formatPercent } from "@/features/panels/format";
import {
  domiciliosComColeta,
  percentualDomicilios,
  type LixoContagem,
  type LixoPanelData,
} from "@/features/panels/lixo/lixoPanel";
import type { LixoDestinoKey } from "@/features/panels/lixo/lixoRows";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type LixoAnaliseInput = {
  data: Pick<LixoPanelData, "totais" | "filters">;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo do time de dados (04/12/2026) foi escrito para um
// município ("em $nm_mun ($sigla_uf)"). Em recortes maiores, "no recorte
// selecionado (Nordeste)" evita errar a preposição de cada área e estado, como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: LixoAnaliseInput): string =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

// INTENTIONAL: uma casa decimal, como os números grandes e o mapa do painel
// (o exemplo do modelo usa duas; decisão igual à do Analfabetismo).
const formatShare = (parte: number, total: number): string =>
  formatPercent(percentualDomicilios(parte, total) ?? 0);

// "10.262 (60,2%)": a contagem e o percentual sobre o total do recorte.
const countAndShare = (
  { total, destinos }: LixoContagem,
  key: LixoDestinoKey,
): string =>
  `${formatNumber(destinos[key])} (${formatShare(destinos[key], total)})`;

const coletaBlock = (input: LixoAnaliseInput): PanelAnalysisBlock => {
  const { totais, filters } = input.data;

  return {
    title: "Panorama",
    text:
      `No Censo de ${filters.ano}, o número de domicílios particulares permanentes ocupados ${describeLugar(input)} foi de ${formatNumber(totais.total)}. ` +
      `O número de domicílios com lixo coletado por serviço de limpeza foi de ${countAndShare(totais, "coletado")}, e o com lixo depositado em caçamba de serviço de limpeza, de ${countAndShare(totais, "cacamba")}. ` +
      `Em conjunto, a cobertura de coleta alcançou ${formatShare(domiciliosComColeta(totais.destinos), totais.total)} dos domicílios.`,
  };
};

const queimadoBlock = (totais: LixoContagem): PanelAnalysisBlock => ({
  title: "Lixo queimado",
  text: `O número de domicílios que queimam o lixo na propriedade foi de ${countAndShare(totais, "queimado")}.`,
});

/**
 * Texto do "Veja análise" do destino do lixo (modelo do time de dados,
 * 04/12/2026, view `infra_destino_lixo.destinacao_lixo_geral_view`): os
 * domicílios do censo, a coleta direta, a caçamba, a cobertura conjunta e o
 * lixo queimado. Sem domicílios no recorte não há texto (null).
 *
 * @example buildLixoAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildLixoAnalise = (
  input: LixoAnaliseInput,
): PanelAnalysis | null => {
  const { totais, filters } = input.data;

  if (totais.total <= 0) return null;

  return {
    blocks: [coletaBlock(input), queimadoBlock(totais)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
