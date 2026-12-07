import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import type { ProtoTone } from "@/components/ProtoPanel/protoStyles";
import type { NivelRaca } from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

// Fora dos módulos "use client": a página, o `loading.tsx` e a moldura
// (NivelInstrucaoPageFrame), que são do servidor, leem os mesmos título,
// ícone, tom e macrotema que os cards do painel (cliente).
export const NIVEL_INSTRUCAO_TITLE = "Nível de instrução";
export const NIVEL_INSTRUCAO_ICON: ProtoIconName = "book";

// O laranja da Educação, o mesmo do analfabetismo e da alfabetização.
export const NIVEL_INSTRUCAO_TONE: ProtoTone = "educacao";

// Selo da capa quando o Contentful não responde ("Painel de Educação").
export const NIVEL_INSTRUCAO_MACROTHEME = "Educação";

// Ids da barra de abas e do painel da aba aberta (`aria-controls`).
export const NIVEL_INSTRUCAO_TAB_IDS = {
  bar: "nivel-instrucao-visao",
  panel: "nivel-instrucao-visao-painel",
} as const;

// Cores fixas dos gráficos, do Figma e do protótipo (`NI_NIV`, `NI_RACAS`).
// Literais: o SVG baixado como imagem não enxerga as variáveis CSS do painel.
// `ink` é a cor do % escrito dentro do trecho da barra.
export const NIVEL_COLORS: Record<NivelKey, { color: string; ink: string }> = {
  sem: { color: "#943D0C", ink: "#FFFFFF" },
  fund: { color: "#1995C1", ink: "#1B1A1C" },
  medio: { color: "#DD7402", ink: "#1B1A1C" },
  sup: { color: "#5CC8E8", ink: "#1B1A1C" },
};

export const NIVEL_RACA_COLORS: Record<NivelRaca, string> = {
  Amarela: "#EFB2CC",
  Branca: "#D65384",
  Indígena: "#AA2C51",
  Parda: "#E482A9",
  Preta: "#76253C",
};

// Colunas da série temporal e barras das áreas de formação.
export const NIVEL_SERIE_COLOR = "#596E1D";
export const NIVEL_AREAS_COLOR = "#943D0C";
