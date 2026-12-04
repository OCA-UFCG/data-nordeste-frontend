import { formatNumber, formatPercent } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import {
  sharePct,
  type EsgotamentoCategoria,
  type EsgotamentoPanelData,
  type EsgotamentoResumo,
} from "@/features/panels/esgotamento/esgotamentoPanel";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type EsgotamentoAnaliseInput = {
  data: Pick<EsgotamentoPanelData, "resumo" | "filters">;
  place: string;
  placeFull: string;
};

// INTENTIONAL: a base tem zero em fossa rudimentar em todos os municípios em
// 2000 e soma esses domicílios em "Outra forma" (ESGOTAMENTO_NOTA_2000). "De 0
// (0,0%)" diria que ninguém usava fossa rudimentar; o texto avisa da junção.
const CENSO_SEM_RUDIMENTAR = 2000;

// INTENTIONAL: o modelo do time de dados (04/12/2026) foi escrito para um
// município ("em $nm_mun ($sigla_uf)"). Em recortes maiores, "no recorte
// selecionado (Nordeste)" evita errar a preposição de cada área e estado, como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: EsgotamentoAnaliseInput): string =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

// "6.267.753 (33,3%)": a contagem e o percentual sobre o total, com uma casa
// como nos números grandes do painel.
const countAndShare = (
  resumo: EsgotamentoResumo,
  key: EsgotamentoCategoria,
): string =>
  `${formatNumber(resumo[key])} (${formatPercent(sharePct(resumo[key], resumo.total))})`;

const describeRudimentar = (resumo: EsgotamentoResumo, ano: number): string =>
  ano === CENSO_SEM_RUDIMENTAR
    ? "e a fossa rudimentar ou buraco não aparece separada neste censo (está somada em outra forma)"
    : `e o com fossa rudimentar ou buraco, de ${countAndShare(resumo, "rudimentar")}`;

const panoramaBlock = (
  input: EsgotamentoAnaliseInput,
  resumo: EsgotamentoResumo,
): PanelAnalysisBlock => {
  const { ano } = input.data.filters;

  return {
    title: "Panorama",
    text:
      `No Censo de ${ano}, o número de domicílios particulares permanentes ocupados ${describeLugar(input)} foi de ${formatNumber(resumo.total)}. ` +
      `O número de domicílios ligados à rede geral ou pluvial foi de ${countAndShare(resumo, "rede")}, o com fossa séptica ou fossa filtro, de ${countAndShare(resumo, "septica")}, ${describeRudimentar(resumo, ano)}.`,
  };
};

const semBanheiroBlock = (resumo: EsgotamentoResumo): PanelAnalysisBlock => ({
  title: "Domicílios sem banheiro",
  text: `O número de domicílios sem banheiro e/ou sanitário foi de ${countAndShare(resumo, "semBanheiro")}.`,
});

/**
 * Texto do "Veja análise" do painel de esgotamento sanitário (modelo do time
 * de dados, 04/12/2026, view
 * `infra_esgotamento_sanitario.esgotamento_sanitario_geral`): domicílios do
 * censo, os três tipos principais de esgotamento e os sem banheiro. Null sem
 * domicílio no recorte.
 *
 * @example buildEsgotamentoAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildEsgotamentoAnalise = (
  input: EsgotamentoAnaliseInput,
): PanelAnalysis | null => {
  const { resumo, filters } = input.data;

  if (!resumo) return null;

  return {
    blocks: [panoramaBlock(input, resumo), semBanheiroBlock(resumo)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
