import {
  rankAridezClasses,
  type AridezAreas,
  type AridezClassKey,
} from "@/features/panels/aridez/aridezClasses";
import { formatAreaKm2Full } from "@/features/panels/aridez/aridezFormat";
import {
  ARIDEZ_BASE_YEAR,
  type AridezTerritorio,
} from "@/features/panels/aridez/aridezPanel";
import { formatNumber } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: as áreas no ano escolhido e no primeiro da
// série, o território, se é um município só, o nome curto do recorte (no meio
// da frase) e o completo (no rodapé).
type AridezAnaliseInput = {
  ano: number;
  areas: AridezAreas;
  baseAreas: AridezAreas | null;
  territorio: AridezTerritorio | null;
  municipio: boolean;
  place: string;
  placeFull: string;
};

const PAB =
  "Área Suscetível à Desertificação do Plano de Ação Brasileiro de Combate à Desertificação (PAB)";

// INTENTIONAL: como nos outros painéis, "no recorte selecionado (Nordeste)"
// fora de um município evita errar a preposição de cada área e estado.
const describeLugar = ({ municipio, place }: AridezAnaliseInput) =>
  municipio ? `em ${place}` : `no recorte selecionado (${place})`;

// O 1991 escolhido repetiria a frase anterior, como no IDH e no IDHM. A
// classe árida só aparece em 2021: em 1991 não havia área nela.
const inicioSentence = (
  { ano, baseAreas }: AridezAnaliseInput,
  key: AridezClassKey,
): string | null => {
  if (!baseAreas || ano === ARIDEZ_BASE_YEAR) return null;
  const periodo = `No período consolidado em ${ARIDEZ_BASE_YEAR} (primeiro da série)`;

  return baseAreas[key] > 0
    ? `${periodo}, a área nessa mesma classe foi de ${formatAreaKm2Full(baseAreas[key])}.`
    : `${periodo}, não havia área nessa mesma classe.`;
};

const panoramaBlock = (input: AridezAnaliseInput): PanelAnalysisBlock => {
  const [maior] = rankAridezClasses(input.areas);
  const territorio = input.territorio
    ? ` de um território de ${formatAreaKm2Full(input.territorio.areaKm2)}`
    : "";
  const sentences = [
    `No período consolidado em ${input.ano}, a classe de aridez com maior área ${describeLugar(input)} foi: ${maior.item.label.toLowerCase()}, com ${formatAreaKm2Full(maior.area)}${territorio}.`,
    inicioSentence(input, maior.item.key),
  ];

  return { title: "Panorama", text: sentences.filter(Boolean).join(" ") };
};

// Num recorte, "Sim"/"Não" vira quantos dos municípios estão na ASD do PAB.
const pabSentence = (
  { municipiosPab, municipios }: AridezTerritorio,
  municipio: boolean,
): string =>
  municipio
    ? `Inclusão do município na ${PAB}: ${municipiosPab > 0 ? "Sim" : "Não"}.`
    : `Municípios do recorte na ${PAB}: ${formatNumber(municipiosPab)} de ${formatNumber(municipios)}.`;

const desertificacaoBlock = ({
  territorio,
  municipio,
}: AridezAnaliseInput): PanelAnalysisBlock => {
  const pab = territorio ? `${pabSentence(territorio, municipio)} ` : "";

  return {
    title: "Desertificação",
    text: `${pab}A classificação por aridez ajuda a identificar áreas com menor disponibilidade de água para a população e para as atividades produtivas.`,
  };
};

/**
 * Texto do "Veja análise" do painel de aridez (modelo do time de dados,
 * 04/12/2026, view `meio_aridez.vw_aridez`): a classe com maior área no ano,
 * a mesma classe em 1991 e a inclusão na ASD do PAB. Null sem área
 * classificada, quando o painel já mostra o aviso de sem dados.
 *
 * @example buildAridezAnalise({ ano: 2021, areas, baseAreas, territorio, municipio: false, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildAridezAnalise = (
  input: AridezAnaliseInput,
): PanelAnalysis | null => {
  if (!rankAridezClasses(input.areas).length) return null;

  return {
    blocks: [panoramaBlock(input), desertificacaoBlock(input)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${input.ano}.`,
  };
};
