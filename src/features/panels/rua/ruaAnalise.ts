import { formatNumber } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import type {
  RuaAno,
  RuaFaixaRendaKey,
  RuaPanelData,
  RuaResumo,
} from "@/features/panels/rua/ruaPanel";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type RuaAnaliseInput = { data: RuaPanelData; place: string; placeFull: string };

// O ano escolhido na série; sem a linha do ano, todos os números ficam sem dado.
const SEM_DADO: Omit<RuaAno, "ano"> = {
  pessoas: null,
  familias: null,
  familiasBolsaFamilia: null,
  criancas: null,
  pcd: null,
  idosos: null,
};

const anoEscolhido = ({ serie, filters }: RuaPanelData) =>
  serie.find(({ ano }) => ano === filters.ano) ?? {
    ano: filters.ano,
    ...SEM_DADO,
  };

// INTENTIONAL: o modelo do time de dados (02/12/2026) foi escrito para um
// município. Em recortes maiores, "o recorte selecionado (Nordeste)" evita
// errar o artigo de cada lugar, como nos outros textos. Mudanças registradas
// em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: RuaAnaliseInput) =>
  data.filters.mun?.length === 1
    ? { sujeito: place, centros: "no município" }
    : { sujeito: `o recorte selecionado (${place})`, centros: "no recorte" };

// IMPORTANT: 2026 é a foto de março do CadÚnico (ver RUA_YEAR_RANGE); o texto
// avisa, como todos os cards do painel.
const describeAno = (ano: number) =>
  ano === 2026 ? "Em 2026 (dados de março)" : `Em ${ano}`;

// WARNING: o modelo lê `dem_rua.vw_pop`, que troca "sem dado" por 0. O painel
// lê a tabela bruta, e a frase sem dado some em vez de dizer 0: crianças e
// adolescentes só existem em 2022 e 2025, o BPC cobre parte dos municípios.
// Redação do feedback dos painéis (12/2026, aba População em situação de rua,
// ajustes gerais 7), com a explicação do BPC.
const BPC_EXPLICACAO =
  "Esse benefício assistencial garante o pagamento mensal de um salário mínimo às pessoas idosas com 65 anos ou mais de idade e às pessoas com deficiência, independentemente da idade, que atendam aos critérios de elegibilidade estabelecidos na legislação.";

const bpcSentence = ({ idosos, pcd }: RuaAno) =>
  idosos === null || pcd === null
    ? null
    : `No que se refere aos grupos populacionais específicos em situação de rua, o número de idosos foi de ${formatNumber(idosos)} e o de pessoas com deficiência (PcD) foi de ${formatNumber(pcd)}, ambas as categorias referentes a beneficiários do Benefício de Prestação Continuada (BPC). ${BPC_EXPLICACAO}`;

const criancasSentence = ({ criancas }: RuaAno) =>
  criancas === null
    ? null
    : `Nos registros da assistência social, o número de crianças e adolescentes em situação de rua foi de ${formatNumber(criancas)}.`;

const cadastroSentence = (input: RuaAnaliseInput, ano: RuaAno) => {
  const familias =
    ano.familias === null
      ? ""
      : ` e um número de famílias nessa situação de ${formatNumber(ano.familias)}`;

  return `${describeAno(input.data.filters.ano)}, ${describeLugar(input).sujeito} registrou no Cadastro Único um número de pessoas em situação de rua de ${formatNumber(ano.pessoas ?? 0)}${familias}.`;
};

const joinSentences = (sentences: (string | null)[]) =>
  sentences.filter((sentence) => sentence !== null).join(" ");

const panoramaBlock = (
  input: RuaAnaliseInput,
  ano: RuaAno,
): PanelAnalysisBlock => ({
  title: "Panorama",
  text: joinSentences([
    cadastroSentence(input, ano),
    bpcSentence(ano),
    criancasSentence(ano),
  ]),
});

const bolsaFamiliaSentence = ({ familiasBolsaFamilia }: RuaAno) =>
  familiasBolsaFamilia === null
    ? null
    : `O número de famílias beneficiárias do Bolsa Família foi de ${formatNumber(familiasBolsaFamilia)}.`;

const rendaSentence = ({ renda }: RuaPanelData) => {
  const familias = (faixa: RuaFaixaRendaKey) =>
    formatNumber(renda.find((item) => item.faixa === faixa)?.familias ?? 0);

  if (!renda.length) return null;

  return `Por faixa de renda, o número de famílias foi de ${familias("pobreza")} em situação de pobreza, ${familias("baixaRenda")} em baixa renda e ${familias("acimaMeioSalario")} com renda acima de meio salário mínimo.`;
};

// O Centro POP só existe a partir de 07/2023: em 2022 é null, e a frase some.
const centrosSentence = (input: RuaAnaliseInput, resumo: RuaResumo) =>
  resumo.centrosPop === null
    ? null
    : `Número de Centros POP ${describeLugar(input).centros}: ${formatNumber(resumo.centrosPop)}.`;

const rendaBlock = (
  input: RuaAnaliseInput,
  ano: RuaAno,
  resumo: RuaResumo,
): PanelAnalysisBlock => ({
  title: "Renda e assistência",
  text: joinSentences([
    bolsaFamiliaSentence(ano),
    rendaSentence(input.data),
    centrosSentence(input, resumo),
  ]),
});

/**
 * Texto do "Veja análise" da população em situação de rua (modelo do time de
 * dados, 02/12/2026): pessoas e famílias no CadÚnico, BPC, crianças e
 * adolescentes, Bolsa Família, faixas de renda e Centros POP no ano
 * escolhido. Frase sem dado no ano some. Null sem dado no recorte.
 *
 * @example buildRuaAnalise({ data, place: "Nordeste", placeFull: "Nordeste" })?.blocks[0].title // "Panorama"
 */
export const buildRuaAnalise = (
  input: RuaAnaliseInput,
): PanelAnalysis | null => {
  const { resumo, filters } = input.data;

  if (!resumo) return null;
  const ano = { ...anoEscolhido(input.data), pessoas: resumo.pessoas };
  const blocks = [panoramaBlock(input, ano), rendaBlock(input, ano, resumo)];

  return {
    blocks: blocks.filter(({ text }) => text),
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${filters.ano}.`,
  };
};
