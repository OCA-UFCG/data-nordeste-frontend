import { maiorSentence } from "@/features/panels/exportacao/exportacaoAnalise";
import { formatUsdExtenso } from "@/features/panels/exportacao/exportacaoFormat";
import type { ImportacaoPanelData } from "@/features/panels/importacao/importacaoPanel";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";
import { describeMesAno } from "@/features/panels/periodoMensal";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type ImportacaoAnaliseInput = {
  data: ImportacaoPanelData;
  place: string;
  placeFull: string;
};

// INTENTIONAL: o modelo foi escrito para um município ("de $nm_mun
// ($sigla_uf)"); em recortes maiores, "do recorte selecionado (Semiárido)",
// como na exportação. Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const describeDe = ({ data, place }: ImportacaoAnaliseInput): string =>
  data.filters.mun?.length === 1
    ? `de ${place}`
    : `do recorte selecionado (${place})`;

// INTENTIONAL: o modelo (item 19, `eco_importacao.vw_importacao_completa`)
// soma o ano (`co_ano`), mas o painel é mensal e todos os cards mostram o mês
// do filtro: o texto segue o mês, a mesma decisão da exportação (04/12/2026).
// Mudança registrada em ~/oca/vejaanalise_mudancas.md.
const panoramaText = (input: ImportacaoAnaliseInput): string => {
  const { mes, ano } = input.data.filters;
  const fob = formatUsdExtenso(input.data.geral.totais.fob);

  return `Em ${describeMesAno(mes, ano)}, o valor das importações ${describeDe(input)} foi de ${fob} FOB.`;
};

// `paises` e `secoes` já vêm do maior para o menor valor FOB.
const origemText = ({ geral }: ImportacaoPanelData): string =>
  [
    maiorSentence("País de origem com maior valor importado", geral.paises[0]),
    maiorSentence(
      "Seção de produtos com maior valor importado",
      geral.secoes[0],
    ),
  ]
    .filter(Boolean)
    .join(" ");

/**
 * Texto do "Veja análise" da importação (modelo do time de dados): o valor
 * importado no mês, o país de origem e a seção de produtos de maior valor.
 * Null sem importação no recorte.
 *
 * @example buildImportacaoAnalise({ data, place: "Camaçari (BA)", placeFull: "Nordeste · Bahia · Camaçari (BA)" })?.blocks[0].text // "Em agosto de 2026, o valor das importações de Camaçari (BA) foi de US$ 908.755 FOB."
 */
export const buildImportacaoAnalise = (
  input: ImportacaoAnaliseInput,
): PanelAnalysis | null => {
  const { data, placeFull } = input;

  if (data.geral.totais.fob <= 0) return null;
  const origem = origemText(data);
  const { mes, ano } = data.filters;

  return {
    blocks: [
      { title: "Panorama", text: panoramaText(input) },
      ...(origem ? [{ title: "Origem e produtos", text: origem }] : []),
    ],
    footnote: `Texto gerado conforme os filtros aplicados: ${placeFull} · ${describeMesAno(mes, ano)}. A seção escolhida na aba Por produto não muda este texto.`,
  };
};
