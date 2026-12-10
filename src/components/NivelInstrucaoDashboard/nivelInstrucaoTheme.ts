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

// Medidas das colunas no Figma (miolos `68:6650` e `68:6654`, desktop).
// Série: 300 px, coluna em 64% do vão de cada censo (256 px, sem o teto de
// 120 px), base 24 px acima da borda de baixo. Faixa etária × raça: gráfico de
// 190 px (217 com a legenda), grupo em 88% do vão (5 colunas de 18,7 px), 8 px
// em cima e 24 embaixo: 158 px de desenho, 39,5 px entre os ticks de 10%.
// INTENTIONAL: só este painel segue o Figma aqui (pedido de 09/12/2026); veja
// `groupShare` e `plotPad` em columnChart.ts.
export const NIVEL_SERIE_COLUMNS = {
  height: 300,
  look: { groupShare: 0.64, plotPad: { top: 22, bottom: 24 } },
} as const;
export const NIVEL_CORIDADE_COLUMNS = {
  height: 190,
  look: { groupShare: 0.88, plotPad: { top: 8, bottom: 24 } },
} as const;

// Colunas da série temporal e barras das áreas de formação.
export const NIVEL_SERIE_COLOR = "#596E1D";
export const NIVEL_AREAS_COLOR = "#943D0C";
