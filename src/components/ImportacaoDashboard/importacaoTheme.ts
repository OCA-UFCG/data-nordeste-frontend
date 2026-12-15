import {
  EXPORTACAO_ANO_COLORS,
  EXPORTACAO_COLORS,
  EXPORTACAO_DESTINO_COLORS,
} from "@/components/ExportacaoDashboard/exportacaoTheme";

// Cores das camadas do protótipo "importacao": colunas da série (#F5791A),
// países e produtos por valor (#BE4610), seções, linha e barras do valor
// médio e produtos por peso (#F79339).
export const IMPORTACAO_COLORS = {
  serie: "#F5791A",
  paises: "#BE4610",
  secoes: "#F79339",
  linha: "#F79339",
  valorMedio: "#F79339",
  produtosFob: "#BE4610",
  produtosKg: "#F79339",
} as const;

// "Maiores municípios importadores": uma cor por posição, as dez do "Top 10
// destinos" da exportação (as seis primeiras são as do protótipo), o azul claro
// e o amarelo da "Fatia de mercado" e o laranja da série, para as 13 linhas não
// repetirem cor. A 11ª, azul claro, segue os azuis; a 13ª não é vermelha, para
// não se confundir com as duas primeiras.
export const IMPORTACAO_MUNICIPIO_COLORS = [
  ...EXPORTACAO_DESTINO_COLORS,
  EXPORTACAO_ANO_COLORS[2021].color,
  EXPORTACAO_ANO_COLORS[2022].color,
  EXPORTACAO_COLORS.serie,
];
