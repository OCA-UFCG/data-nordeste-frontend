import {
  type BalancaPanelData,
  type BalancaValores,
  saldoComercial,
} from "@/features/panels/balanca/balancaPanel";
import { mesParcial } from "@/features/panels/balanca/balancaPeriodos";
import { MESES } from "@/features/panels/exportacao/exportacaoFilters";
import { capitalizeScale, formatNumberCompact } from "@/features/panels/format";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type BalancaAnaliseInput = {
  data: BalancaPanelData;
  place: string;
  placeFull: string;
};

/**
 * Valor em dólares como no modelo ("US$ 24,78 Bi"), com o menos depois do
 * "US$" no saldo negativo.
 *
 * @example formatUsd(-2_497_000_000) // "US$ −2,50 Bi"
 */
export const formatUsd = (value: number): string =>
  `US$ ${capitalizeScale(formatNumberCompact(value, 2)).replace(/^-/, "−")}`;

// INTENTIONAL: o modelo do time de dados (04/12/2026) foi escrito para um
// município ("$desc_municipio ($sg_uf_mun) registrou"). Em recortes maiores,
// "o recorte selecionado (Nordeste)", como nos outros painéis. Mudança
// registrada em ~/oca/vejaanalise_mudancas.md.
const describeSujeito = ({ data, place }: BalancaAnaliseInput): string =>
  data.filters.mun?.length === 1 ? place : `o recorte selecionado (${place})`;

// INTENTIONAL: o modelo soma o ano (`co_ano`), não o mês do filtro. No ano em
// curso a carga vai só até o último mês com dado, e "Em 2026" diria que o ano
// está completo.
const describeAno = ({ periodos, filters }: BalancaPanelData): string => {
  const mes = mesParcial(periodos, filters.ano);

  return mes
    ? `Em ${filters.ano} (até ${MESES[mes - 1]})`
    : `Em ${filters.ano}`;
};

// O sinal do saldo em palavras, para quem não lê o "−".
const describeResultado = (saldo: number): string => {
  if (saldo > 0) return ", um superávit";
  if (saldo < 0) return ", um déficit";

  return "";
};

const valoresDoAno = ({
  serieAnual,
  filters,
}: BalancaPanelData): BalancaValores | null => {
  const ano = serieAnual?.find((item) => item.ano === filters.ano);

  return ano && ano.exportacao + ano.importacao > 0 ? ano : null;
};

/**
 * Texto do "Veja análise" da balança comercial (modelo do time de dados,
 * view `eco_comercio_exterior.impexp_completa`): exportações e importações
 * do ano escolhido e o saldo. Null sem comércio exterior no ano (ou sem a
 * série anual, que estourou o tempo).
 *
 * @example buildBalancaAnalise({ data, place: "Recife (PE)", placeFull: "Recife (PE)" })?.blocks[1].title // "Saldo comercial"
 */
export const buildBalancaAnalise = (
  input: BalancaAnaliseInput,
): PanelAnalysis | null => {
  const valores = valoresDoAno(input.data);

  if (!valores) return null;
  const saldo = saldoComercial(valores);

  return {
    blocks: [
      {
        title: "Panorama",
        text: `${describeAno(input.data)}, ${describeSujeito(input)} registrou ${formatUsd(valores.exportacao)} FOB em exportações e ${formatUsd(valores.importacao)} FOB em importações.`,
      },
      {
        title: "Saldo comercial",
        text: `O saldo comercial, calculado como exportações menos importações, foi de ${formatUsd(saldo)}${describeResultado(saldo)}.`,
      },
    ],
    footnote: `Texto gerado conforme os filtros aplicados: ${input.placeFull} · ${input.data.filters.ano}. O texto soma o ano inteiro; o mês escolhido não o muda.`,
  };
};
