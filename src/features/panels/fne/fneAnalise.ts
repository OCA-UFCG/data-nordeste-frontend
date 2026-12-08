import type { FneBreakdown } from "@/features/panels/fne/fneBreakdowns";
import { FNE_YEAR_RANGE } from "@/features/panels/fne/fneFilters";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";
import { describeFneSelection } from "@/features/panels/fne/fneSelection";
import {
  formatNumber,
  formatNumberCompact,
  formatPercent,
} from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// Singular de 1 a menos de 2 ("R$ 1,31 bilhão"), plural a partir de 2.
const SCALE_WORDS: Record<string, [string, string]> = {
  tri: ["trilhão", "trilhões"],
  bi: ["bilhão", "bilhões"],
  mi: ["milhão", "milhões"],
  mil: ["mil", "mil"],
};

// "R$ 87,33 milhões", como no exemplo do modelo.
const formatReaisExtenso = (value: number): string =>
  `R$ ${formatNumberCompact(value, 2).replace(
    /^([\d,.]+) (\w+)$/,
    (_, number: string, scale: string) =>
      `${number} ${SCALE_WORDS[scale][number.startsWith("1,") ? 0 : 1]}`,
  )}`;

const formatShare = (part: number, total: number): string =>
  formatPercent((part / total) * 100, 2);

const LIST = new Intl.ListFormat("pt-BR", { type: "conjunction" });

// INTENTIONAL: o modelo (doc "DataNE_Textos_Veja_Analise_24_Paineis", seção
// 23) foi escrito para um município ("em $nm_mun ($sigla_uf)"). Em recortes
// maiores, "no recorte selecionado (...)", como nos outros painéis.
const describeLugar = (data: FnePanelData): string => {
  const [selected] = data.filters.muns;
  const municipio = data.municipios.find((item) => item.cdMun === selected);

  if (data.filters.muns.length === 1 && municipio) {
    return `em ${municipio.nome}`;
  }

  return `no recorte selecionado (${describeFneSelection(data).replace(/ · \d{4}$/, "")})`;
};

// Os de maior quantidade; mais de um quando empatam, para não forçar um
// vencedor (orientação do doc).
const leaders = (rows: FneBreakdown[]): FneBreakdown[] => {
  const top = Math.max(0, ...rows.map((row) => row.quantidade));

  return top ? rows.filter((row) => row.quantidade === top) : [];
};

const panorama = (data: FnePanelData): PanelAnalysisBlock => {
  const { filters, totais, inicio } = data;
  const atual = `Em ${filters.ano}, o número de contratações do FNE ${describeLugar(data)} foi de ${formatNumber(totais.quantidade)}, com valor total de ${formatReaisExtenso(totais.valor)}.`;

  // Sem a comparação no próprio 1º ano ou quando o recorte não existia nele.
  if (filters.ano === FNE_YEAR_RANGE.first || !inicio) {
    return { title: "Panorama", text: atual };
  }

  return {
    title: "Panorama",
    text: `${atual} Em ${FNE_YEAR_RANGE.first}, o número de contratações havia sido de ${formatNumber(inicio.quantidade)}, com valor total de ${formatReaisExtenso(inicio.valor)}.`,
  };
};

const segmentoText = ({ filters, setores, totais }: FnePanelData) => {
  const top = leaders(setores);
  const names = top.map((row) => row.label.toLocaleLowerCase("pt-BR"));

  if (!top.length) return null;
  if (top.length > 1) {
    return `Segmentos econômicos empatados com o maior número de contratações em ${filters.ano}: ${LIST.format(names)}, com ${formatShare(top[0].quantidade, totais.quantidade)} das operações cada (${formatNumber(top[0].quantidade)}).`;
  }

  const [segmento] = top;

  return `Segmento econômico com maior número de contratações em ${filters.ano}: ${names[0]}, com ${formatShare(segmento.quantidade, totais.quantidade)} das operações (${formatNumber(segmento.quantidade)}) e ${formatShare(segmento.valor, totais.valor)} do valor (${formatReaisExtenso(segmento.valor)}).`;
};

const programaText = ({ programas, totais }: FnePanelData) => {
  const top = leaders(programas);
  const share = top.length
    ? formatShare(top[0].quantidade, totais.quantidade)
    : "";

  if (!top.length) return null;
  if (top.length > 1) {
    return `Programas empatados com o maior número de contratações: ${LIST.format(top.map((row) => row.label))}, com ${share} das operações cada.`;
  }

  return `Programa com maior número de contratações: ${top[0].label}, com ${share} das operações.`;
};

/**
 * Texto do "Veja análise" do FNE (modelo do time de dados, doc
 * "DataNE_Textos_Veja_Analise_24_Paineis", seção 23): contratações do ano
 * contra o 1º ano da série, o segmento e o programa com mais operações.
 * Calculado das tabelas do painel, não da `vw_fne_painel`, que só serve a um
 * município e a 2025. Null sem contratação no recorte.
 *
 * @example buildFneAnalise(panel)?.blocks[0].title // "Panorama"
 */
export const buildFneAnalise = (data: FnePanelData): PanelAnalysis | null => {
  if (!data.totais.quantidade) return null;

  const destaques = [segmentoText(data), programaText(data)].filter(Boolean);

  return {
    blocks: [
      panorama(data),
      ...(destaques.length
        ? [{ title: "Setor e programa", text: destaques.join(" ") }]
        : []),
    ],
    footnote: `Texto gerado conforme os filtros aplicados: ${describeFneSelection(data)}.`,
  };
};
