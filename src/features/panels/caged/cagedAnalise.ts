import { cagedNumeros } from "@/features/panels/caged/cagedIndicadores";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import type { CagedSetor } from "@/features/panels/caged/cagedSetor";
import { formatNumber } from "@/features/panels/format";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";
import { describeMesAno } from "@/features/panels/periodoMensal";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type CagedAnaliseInput = {
  data: CagedPanelData;
  place: string;
  placeFull: string;
};

// Setor que a fonte não identifica: resíduo do registro, não "o setor com
// mais admissões" (o card de setores também o deixa por último).
const SETOR_NAO_IDENTIFICADO = "Não identificado";

// Texto fixo do modelo do time de dados (14/12/2026), igual em todo recorte.
export const CAGED_RESSALVA =
  "Os resultados mostram a movimentação de vínculos formais; não representam a taxa de desemprego nem o conjunto das ocupações informais.";

// INTENTIONAL: o modelo foi escrito para um município ("em Petrolina (PE)").
// Em recortes maiores, "no recorte selecionado (Nordeste)" evita errar a
// preposição de cada área e estado, como na imunização.
const describeLugar = ({ data, place }: CagedAnaliseInput): string =>
  data.filters.mun?.length === 1
    ? `em ${place}`
    : `no recorte selecionado (${place})`;

// O modelo conta linhas dos microdados (`mvw_caged_<ano>`); a soma de
// `admissoes` na view agregada dá o mesmo número sem passar do timeout.
const setorComMaisAdmissoes = (setores: readonly CagedSetor[]) =>
  setores
    .filter(({ nome }) => nome !== SETOR_NAO_IDENTIFICADO)
    .reduce<CagedSetor | null>(
      (maior, item) =>
        item.admissoes > (maior?.admissoes ?? 0) ? item : maior,
      null,
    );

const setorSentence = (setores: readonly CagedSetor[]): string | null => {
  const maior = setorComMaisAdmissoes(setores);

  return maior
    ? `Setor com maior número de admissões: ${maior.nome}, com ${formatNumber(maior.admissoes)} admissões.`
    : null;
};

const movimentoSentences = (input: CagedAnaliseInput): string | null => {
  const { mes, ano } = input.data.filters;
  const numeros = cagedNumeros(input.data.geral, mes);
  if (!numeros) return null;

  return [
    `Em ${describeMesAno(mes, ano)}, o número de admissões ${describeLugar(input)} foi de ${formatNumber(numeros.admissoes)}, e o de desligamentos, de ${formatNumber(numeros.desligamentos)}.`,
    `O saldo, calculado como admissões menos desligamentos, foi de ${formatNumber(numeros.saldo)} vínculos formais.`,
  ].join(" ");
};

/**
 * Texto do "Veja análise" do CAGED, no modelo do time de dados: admissões,
 * desligamentos e saldo do mês, o setor com mais admissões e a ressalva de
 * que são só vínculos formais. Null sem movimentação no recorte (a página
 * mostra o aviso).
 *
 * @example buildCagedAnalise({ data, place: "Petrolina (PE)", placeFull: "Nordeste · Petrolina (PE)" })?.blocks[0].text // "Em agosto de 2026, o número de admissões em Petrolina (PE) foi de 24, …"
 */
export const buildCagedAnalise = (
  input: CagedAnaliseInput,
): PanelAnalysis | null => {
  const movimento = movimentoSentences(input);
  if (!movimento) return null;
  const { mes, ano } = input.data.filters;
  const text = [
    movimento,
    setorSentence(input.data.setor.setores),
    CAGED_RESSALVA,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    blocks: [{ title: "Panorama", text }],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${describeMesAno(mes, ano)}. A aba aberta não muda este texto.`,
  };
};
