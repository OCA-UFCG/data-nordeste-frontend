import { formatPercent } from "@/features/panels/format";
import type {
  CoberturaVacina,
  ImunizacaoPanelData,
} from "@/features/panels/imunizacao/imunizacaoPanel";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo com o ano (no rodapé).
export type ImunizacaoAnaliseInput = {
  data: Pick<ImunizacaoPanelData, "filters" | "vacinas">;
  place: string;
  placeFull: string;
};

const LISTA = new Intl.ListFormat("pt-BR", {
  style: "long",
  type: "conjunction",
});

// Texto fixo do modelo do time de dados (03/12/2026), igual em todo recorte.
export const IMUNIZACAO_LEITURA =
  "Cada vacina deve ser interpretada segundo seu público-alvo e sua meta. Coberturas superiores a 100% indicam que o número de doses consideradas no cálculo excedeu a população-alvo estimada, o que pode decorrer de diferenças entre as estimativas populacionais e a população efetivamente vacinada, da vacinação de pessoas não residentes no município ou de inconsistências nos registros.";

// INTENTIONAL: o modelo foi escrito para um município. Em recortes maiores,
// "no recorte selecionado (Nordeste)" evita errar a preposição de cada área e
// estado ("no Nordeste", "na Bahia"), como no quilombola. Mudança registrada
// em ~/oca/vejaanalise_mudancas.md.
const describeLugar = ({ data, place }: ImunizacaoAnaliseInput) =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

const metaText = (meta: number | null) =>
  meta === null ? null : `meta: ${formatPercent(meta, 0)}`;

const nomeComMeta = ({ vacina, meta }: CoberturaVacina) =>
  meta === null ? vacina : `${vacina} (${metaText(meta)})`;

/**
 * Vacinas empatadas com a mesma cobertura e a(s) meta(s). Uma meta só vai no
 * fim ("com 90,22% (meta: 90%)"); metas diferentes vão junto de cada vacina.
 * INTENTIONAL: Hepatite B (<= 1 dia) e (<= 2 dias) não têm meta no banco; o
 * parêntese some em vez de "meta: —" (decisão da Rayane, 03/12/2026).
 *
 * @example describeEmpatadas([{ vacina: "BCG", cobertura: 100.4, meta: 90 }]) // "BCG, com 100,40% (meta: 90%)"
 */
export const describeEmpatadas = (vacinas: CoberturaVacina[]): string => {
  const cobertura = `com ${formatPercent(vacinas[0].cobertura, 2)}`;
  const metas = new Set(vacinas.map(({ meta }) => meta));

  if (metas.size > 1)
    return `${LISTA.format(vacinas.map(nomeComMeta))}, ${cobertura}`;
  const nomes = LISTA.format(vacinas.map(({ vacina }) => vacina));
  const meta = metaText(vacinas[0].meta);

  return meta ? `${nomes}, ${cobertura} (${meta})` : `${nomes}, ${cobertura}`;
};

// INTENTIONAL: em 2025, 237 municípios têm várias vacinas com a mesma maior
// cobertura (Parari-PB: 6 com 158,33%). Todas entram, no plural; escolher uma
// esconderia as outras (decisão da Rayane, 03/12/2026). Em ordem alfabética:
// o GROUP BY do banco não garante ordem, e o texto mudaria entre cargas.
const empatadasCom = (vacinas: CoberturaVacina[], cobertura: number) =>
  vacinas
    .filter((vacina) => vacina.cobertura === cobertura)
    .sort((a, b) => a.vacina.localeCompare(b.vacina, "pt-BR"));

const sujeito = (vacinas: CoberturaVacina[], extremo: "maior" | "menor") =>
  vacinas.length === 1
    ? `vacina com ${extremo} cobertura`
    : `vacinas com ${extremo} cobertura`;

const artigo = (vacinas: CoberturaVacina[]) =>
  vacinas.length === 1 ? "a" : "as";

const verbo = (vacinas: CoberturaVacina[]) =>
  vacinas.length === 1 ? "foi" : "foram";

/**
 * Parágrafo do modelo com a maior e a menor cobertura do ano. A lista vem em
 * ordem decrescente (`coberturasPorVacina`). Se todas empatam, a frase da
 * menor repetiria a da maior e some.
 *
 * @example describeExtremos({ data, place: "Recife (PE)", placeFull }) // "Em 2025, a vacina com maior cobertura em Recife (PE) foi: Hepatite B (< 30 Dias), com 134,40% (meta: 95%). A vacina com menor cobertura foi: Influenza, com 20,00% (meta: 90%)."
 */
export const describeExtremos = (input: ImunizacaoAnaliseInput): string => {
  const { vacinas, filters } = input.data;
  const maiores = empatadasCom(vacinas, vacinas[0].cobertura);
  const menores = empatadasCom(vacinas, vacinas[vacinas.length - 1].cobertura);
  const maior = `Em ${filters.ano}, ${artigo(maiores)} ${sujeito(maiores, "maior")} ${describeLugar(input)} ${verbo(maiores)}: ${describeEmpatadas(maiores)}.`;

  if (menores.length === vacinas.length) return maior;
  const artigoMenor = menores.length === 1 ? "A" : "As";

  return `${maior} ${artigoMenor} ${sujeito(menores, "menor")} ${verbo(menores)}: ${describeEmpatadas(menores)}.`;
};

/**
 * Texto do "Veja análise" da imunização (modelo do time de dados, 03/12/2026):
 * a vacina de maior e a de menor cobertura do recorte, com a meta, e a nota
 * sobre como ler coberturas acima de 100%. Null sem vacina com público-alvo.
 *
 * @example buildImunizacaoAnalise({ data, place: "Nordeste", placeFull: "Nordeste · 2025" })?.blocks[0].title // "Panorama"
 */
export const buildImunizacaoAnalise = (
  input: ImunizacaoAnaliseInput,
): PanelAnalysis | null => {
  if (input.data.vacinas.length === 0) return null;
  const blocks: PanelAnalysisBlock[] = [
    { title: "Panorama", text: describeExtremos(input) },
    { title: "Como interpretar", text: IMUNIZACAO_LEITURA },
  ];

  return {
    blocks,
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull}.`,
  };
};
