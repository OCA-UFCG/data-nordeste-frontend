import type { LixoDestinoKey } from "@/features/panels/lixo/lixoRows";

// Cores dos destinos na rosca, nas barras e nas legendas (camadas "Rosca" e
// "Legenda" do Figma do destino do lixo): azuis para a coleta e a queima,
// laranjas para enterro, descarte e outro destino. `ink` é a cor do % escrito
// dentro do trecho da barra.
export const LIXO_DESTINO_COLORS: Record<
  LixoDestinoKey,
  { color: string; ink: string }
> = {
  coletado: { color: "#A7C5FF", ink: "#1b1a1c" },
  cacamba: { color: "#769FFF", ink: "#1b1a1c" },
  queimado: { color: "#3F6EFF", ink: "#ffffff" },
  enterrado: { color: "#FABD77", ink: "#1b1a1c" },
  jogado: { color: "#F5791A", ink: "#1b1a1c" },
  outro: { color: "#BE4610", ink: "#ffffff" },
};

// Coluna da série temporal (a "Colunas" do Figma).
export const LIXO_SERIE_COLOR = "#769FFF";
