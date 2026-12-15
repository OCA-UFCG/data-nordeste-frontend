import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Ícone "$" da capa, da barra e dos números (o "Attach money" do Figma).
export const EXPORTACAO_ICON: ProtoIconName = "usd";

// Ícone do big number do peso (feedback dos painéis, 12/2026).
export const EXPORTACAO_PESO_ICON: ProtoIconName = "peso";

// Cores das camadas do Figma "Exportação": colunas da série anual e linha da
// mensal (#F79339), barras dos estados e do valor médio (#F5791A), seções e
// produtos por valor (#BE4610 na Geral, #F99C07 na Produto) e por peso
// (#BE4610).
export const EXPORTACAO_COLORS = {
  serie: "#F79339",
  linha: "#F5791A",
  estados: "#F5791A",
  valorMedio: "#F5791A",
  secoesFob: "#BE4610",
  secoesKg: "#BE4610",
  produtosFob: "#F99C07",
  produtosKg: "#BE4610",
} as const;

// "Top 10 destinos": uma cor por posição, da camada de cada linha do Figma.
export const EXPORTACAO_DESTINO_COLORS = [
  "#BF1621",
  "#E5333F",
  "#BE4610",
  "#F5791A",
  "#F99C07",
  "#97B42E",
  "#758F21",
  "#596E1D",
  "#1995C1",
  "#1A6184",
] as const;

// "Fatia de mercado": uma cor por ano (camadas "Bahia 2010" … "Bahia 2026"),
// com a cor do texto dentro do trecho (escuro nos tons claros).
export const EXPORTACAO_ANO_COLORS: Record<
  number,
  { color: string; ink: string }
> = {
  2010: { color: "#1A6184", ink: "#ffffff" },
  2020: { color: "#1995C1", ink: "#ffffff" },
  2021: { color: "#5CC8E8", ink: "#1b1a1c" },
  2022: { color: "#FFBE20", ink: "#1b1a1c" },
  2023: { color: "#F99C07", ink: "#1b1a1c" },
  2024: { color: "#E65E10", ink: "#ffffff" },
  2025: { color: "#BE4610", ink: "#ffffff" },
  2026: { color: "#D2260E", ink: "#ffffff" },
};

// Ano sem cor no Figma (um ano novo na carga): o vermelho do último.
export const EXPORTACAO_ANO_FALLBACK = { color: "#8F1A0A", ink: "#ffffff" };
