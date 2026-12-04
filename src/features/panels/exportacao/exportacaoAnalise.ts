import { describeMesAno } from "@/features/panels/exportacao/exportacaoFilters";
import { formatUsdExtenso } from "@/features/panels/exportacao/exportacaoFormat";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

// O que o texto precisa saber: os dados do recorte, o nome curto do lugar (no
// meio da frase) e o completo (no rodapé).
type ExportacaoAnaliseInput = {
  data: ExportacaoPanelData;
  place: string;
  placeFull: string;
};

type MaiorValor = { nome: string; fob: number };

// INTENTIONAL: o modelo do time de dados (04/12/2026) foi escrito para um
// município ("$desc_municipio ($sg_uf_mun) registrou"). Em recortes maiores,
// "o recorte selecionado (Nordeste)", como nos outros painéis. Mudança
// registrada em ~/oca/vejaanalise_mudancas.md.
const describeSujeito = ({ data, place }: ExportacaoAnaliseInput): string =>
  data.filters.mun?.length === 1 ? place : `o recorte selecionado (${place})`;

// INTENTIONAL: o modelo soma o ano (`co_ano`), mas o painel é mensal e todos
// os cards mostram o mês do filtro. Decisão da Rayane (04/12/2026): o texto
// segue o mês, para não contradizer os cards.
const panoramaText = (input: ExportacaoAnaliseInput): string => {
  const { mes, ano } = input.data.filters;
  const fob = formatUsdExtenso(input.data.geral.totais.fob);

  return `Em ${describeMesAno(mes, ano)}, ${describeSujeito(input)} registrou ${fob} FOB em exportações.`;
};

// Sem artigo, depois de dois-pontos: a view não diz o artigo de cada nome
// ("a China", "os Estados Unidos"). Nota do modelo.
const maiorSentence = (rotulo: string, maior?: MaiorValor) =>
  maior ? `${rotulo}: ${maior.nome} (${formatUsdExtenso(maior.fob)}).` : null;

// `paises` e `secoesFob` já vêm do maior para o menor valor FOB.
const destinoText = ({ geral }: ExportacaoPanelData): string =>
  [
    maiorSentence("País de destino com maior valor exportado", geral.paises[0]),
    maiorSentence(
      "Seção de produtos com maior valor exportado",
      geral.secoesFob[0],
    ),
  ]
    .filter(Boolean)
    .join(" ");

/**
 * Texto do "Veja análise" da exportação (modelo do time de dados, view
 * `eco_comercio_exterior.impexp_completa`): o valor exportado no mês, o país
 * de destino e a seção de produtos de maior valor. Null sem exportação no
 * recorte.
 *
 * @example buildExportacaoAnalise({ data, place: "Camaçari (BA)", placeFull: "Nordeste · Bahia · Camaçari (BA)" })?.blocks[0].title // "Panorama"
 */
export const buildExportacaoAnalise = (
  input: ExportacaoAnaliseInput,
): PanelAnalysis | null => {
  const { data, placeFull } = input;

  if (data.geral.totais.fob <= 0) return null;
  const destino = destinoText(data);
  const { mes, ano } = data.filters;

  return {
    blocks: [
      { title: "Panorama", text: panoramaText(input) },
      ...(destino ? [{ title: "Destino e produtos", text: destino }] : []),
    ],
    footnote: `Texto gerado conforme os filtros aplicados: ${placeFull} · ${describeMesAno(mes, ano)}. A seção escolhida nas abas Produto e Mercado não muda este texto.`,
  };
};
