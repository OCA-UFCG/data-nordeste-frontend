import { EXPORTACAO_DESTINO_COLORS } from "@/components/ExportacaoDashboard/exportacaoTheme";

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

// "Maiores municípios importadores": uma cor por posição, as seis primeiras
// do "Top 10 destinos" da exportação (as mesmas do protótipo).
export const IMPORTACAO_MUNICIPIO_COLORS = EXPORTACAO_DESTINO_COLORS.slice(
  0,
  6,
);
