// Textos do painel de aridez do protótipo (aridez.html). Ficam fora dos
// componentes para a página (servidor) e o painel (cliente) lerem a mesma redação.

import { ARIDEZ_SOURCE_TEXT } from "@/components/AridezDashboard/aridezTheme";

// Fallback da capa: cópia do `abovePanelDescription` do Contentful.
export const ARIDEZ_LEAD =
  "O painel de Índice de Aridez reúne dados sobre a disponibilidade hídrica e a suscetibilidade à desertificação nos territórios abrangidos pelo Data Nordeste. As informações permitem analisar a classificação climática dos municípios, a extensão das áreas suscetíveis à desertificação e sua distribuição territorial. O exame desses dados possibilita entender os padrões de disponibilidade hídrica dos territórios, identificar áreas sob maior pressão ambiental e subsidiar estratégias de convivência com a seca e de mitigação dos processos de desertificação.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const ARIDEZ_CARD_SOURCE = `Fonte: ${ARIDEZ_SOURCE_TEXT}`;

export const ARIDEZ_MAP_TITLE = "Índice de aridez";

export const ARIDEZ_MAP_MOBILE_TITLE = "Índice de aridez";

// Texto do ⓘ dos dois números de destaque (feedback dos painéis, 10/12/2026):
// o nome do número vai em negrito no ⓘ, por isso fica separado do resto.
export const ARIDEZ_BIG_NUMBER_INFO = {
  km2: {
    term: "Áreas suscetíveis à desertificação (Km²)",
    text: " corresponde à extensão territorial, em quilômetros quadrados (km²), com Índice de Aridez (IA) inferior a 0,65, abrangendo as classes hiperárida, árida, semiárida e subúmida seca, consideradas climaticamente suscetíveis à desertificação. As áreas sem dados não são consideradas no cálculo.",
  },
  pct: {
    term: "Área suscetível à desertificação (%)",
    text: " corresponde ao percentual da área territorial classificada com Índice de Aridez (IA) inferior a 0,65 em relação à área total com dados disponíveis para o recorte geográfico selecionado. As áreas sem dados não são consideradas no cálculo.",
  },
} as const;

export const ARIDEZ_SAIBA_MAIS_TITLE = "Saiba mais";

export const ARIDEZ_SAIBA_MAIS_SUMMARY =
  "O Índice de Aridez (IA) é um indicador utilizado para avaliar o grau de disponibilidade hídrica de uma região, considerando a relação entre a quantidade de chuva e a perda de água para a atmosfera por evaporação e transpiração. Esse índice permite compreender as condições climáticas de um território e sua maior ou menor suscetibilidade à escassez de água.";

export const ARIDEZ_SAIBA_MAIS_PARAGRAPHS: readonly string[] = [
  "Quanto menor o valor do índice, mais secas tendem a ser as condições ambientais. Já valores mais elevados indicam maior disponibilidade hídrica e condições mais favoráveis à manutenção da vegetação e das atividades produtivas. Com base nessa relação, os territórios podem ser classificados em diferentes categorias climáticas: hiperárido, árido, semiárido, subúmido seco e úmido.",
  "O Índice de Aridez também é uma importante ferramenta para identificar Áreas Suscetíveis à Desertificação (ASD), fenômeno caracterizado pela degradação das terras em regiões secas. Segundo os critérios adotados pela Convenção das Nações Unidas de Combate à Desertificação (UNCCD), áreas com índice inferior a 0,65 são consideradas mais vulneráveis a esse processo, exigindo maior atenção no planejamento ambiental e na gestão dos recursos naturais.",
  "Os dados sobre o Índice permitem monitorar as condições climáticas, identificar áreas mais vulneráveis à escassez hídrica e subsidiar estratégias de adaptação às secas. Essas informações apoiam ações voltadas à conservação ambiental, ao planejamento territorial e ao desenvolvimento sustentável dos territórios.",
];
