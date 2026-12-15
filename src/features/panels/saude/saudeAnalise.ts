import { formatPessoas } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type {
  SaudePanelData,
  SaudeResumo,
} from "@/features/panels/saude/saudePanel";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type SaudeAnaliseInput = {
  data: SaudePanelData;
  place: string;
  placeFull: string;
};

// O ano isolado antes de 2020 na view (ver SAUDE_YEAR_RANGE). O feedback dos
// painéis (12/2026) pediu para não chamá-lo de "início da série": entre 2011 e
// 2019 não há dados.
const ANO_CENARIO = 2010;

// INTENTIONAL: o modelo do time de dados (03/12/2026) foi escrito para um
// município. Em recortes maiores, "no recorte selecionado (Nordeste)" evita
// errar a preposição de cada área e estado ("no Nordeste", "na Bahia"), como
// nos outros painéis. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: SaudeAnaliseInput) =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

const panoramaBlock = (
  input: SaudeAnaliseInput,
  resumo: SaudeResumo,
): PanelAnalysisBlock => {
  // INTENTIONAL: o modelo (03/12/2026) citava as clínicas ou centros de
  // especialidade (20.711 no Nordeste em 2025), número que não está em nenhum
  // big number. O feedback dos painéis (12/2026) pediu o texto alinhado aos
  // big numbers: a terceira categoria agora é a dos postos de saúde.
  return {
    title: "Panorama",
    text:
      `Em ${input.data.filters.ano}, o número de estabelecimentos de saúde cadastrados no CNES ${describeLugar(input)} foi de ${formatPessoas(resumo.total)}. ` +
      `O número de hospitais foi de ${formatPessoas(resumo.hospitais)}, o de centros de saúde ou unidades básicas, de ${formatPessoas(resumo.ubs)}, e o de postos de saúde, de ${formatPessoas(resumo.postos)}.`,
  };
};

// `categorias` vem do maior para o menor (ver loadCategorias).
const maiorCategoriaSentence = ({ categorias }: SaudePanelData) => {
  const [maior] = categorias;

  return maior
    ? `Categoria com maior número de estabelecimentos: ${maior.categoria}, com ${formatPessoas(maior.total)} unidades.`
    : null;
};

// Com o Ano em 2010, a frase repetiria o número do 1º parágrafo; sem 2010 na
// série do recorte, não há o que comparar. Nos dois casos ela some.
const cenarioSentence = ({ filters, serie }: SaudePanelData) => {
  const cenario = serie.find(({ ano }) => ano === ANO_CENARIO);

  if (filters.ano === ANO_CENARIO || !cenario) return null;

  return `Em ${ANO_CENARIO}, o número total de estabelecimentos havia sido de ${formatPessoas(cenario.total)}.`;
};

const AVISO_CAPACIDADE =
  "A quantidade de unidades, isoladamente, não informa a capacidade de atendimento, a disponibilidade de profissionais ou a qualidade dos serviços.";

const categoriasBlock = (data: SaudePanelData): PanelAnalysisBlock => ({
  title: `Categorias e cenário em ${ANO_CENARIO}`,
  text: [maiorCategoriaSentence(data), cenarioSentence(data), AVISO_CAPACIDADE]
    .filter(Boolean)
    .join(" "),
});

/**
 * Texto do "Veja análise" dos estabelecimentos de saúde (modelo do time de
 * dados, 03/12/2026, com o feedback dos painéis de 12/2026): o total e os três
 * big numbers do ano, a maior categoria e o cenário em 2010. Null sem estabelecimento no recorte.
 *
 * @example buildSaudeAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildSaudeAnalise = (
  input: SaudeAnaliseInput,
): PanelAnalysis | null => {
  const { resumo, filters } = input.data;

  if (!resumo) return null;

  return {
    blocks: [panoramaBlock(input, resumo), categoriasBlock(input.data)],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
