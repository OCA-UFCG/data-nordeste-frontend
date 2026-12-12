import type { QgisClass } from "@/features/panelMap/geodataTypes";
import type { FneVisao } from "@/features/panels/fne/fneFilters";

// Teto da faixa de cima, acima de qualquer município: o maior é Fortaleza,
// com 49.503 contratações e R$ 1,13 Bi em 2025 (conferido no gamma, 07/12/2026).
const TETO = 1e13;

// Cores das faixas no Figma e nos qgz do time de dados (`23QntContrat.qgz`,
// `23ValorContrat.qgz`, pasta `fne` do Drive). IMPORTANT: a 1ª faixa é verde
// (#00BD47); o qgz original a trazia amarela e foi corrigido em 07/12/2026.
const COLORS = ["#00BD47", "#018F39", "#E482A9", "#8D2744", "#47101F"];

// INTENTIONAL: o Figma não tem esta faixa, mas em 2021–2023 há municípios sem
// nenhuma contratação (81, 13 e 12), que cairiam em "1 a 300" (decisão do
// André, 07/12/2026).
const SEM_CONTRATACOES: QgisClass = {
  lower: 0,
  upper: 0,
  label: "Sem contratações",
  color: "#FFFFFF",
};

const faixas = (limits: number[], labels: string[]): readonly QgisClass[] => [
  SEM_CONTRATACOES,
  ...labels.map((label, index) => ({
    lower: limits[index],
    upper: limits[index + 1] ?? TETO,
    label,
    color: COLORS[index],
  })),
];

/**
 * Classes do mapa por município, uma lista por aba. Semântica do QGIS: a 1ª
 * fechada nos dois lados ([0, 0]), as outras abertas embaixo ((0, 300]...).
 * Os rótulos são os do Figma, com a abreviação dos painéis ("Mi"), salvo
 * "Até R$ 5 Mi": o Figma diz "R$ 1 a 5 Mi", mas 82 municípios ficaram abaixo
 * de R$ 1 Mi em 2025.
 *
 * @example FNE_MAP_CLASSES.quantidade[1].label // "1 a 300"
 */
export const FNE_MAP_CLASSES: Record<FneVisao, readonly QgisClass[]> = {
  quantidade: faixas(
    [0, 300, 600, 900, 1500],
    ["1 a 300", "301 a 600", "601 a 900", "901 a 1.500", "Mais de 1.500"],
  ),
  valor: faixas(
    [0, 5e6, 5e7, 2e8, 3.5e8],
    [
      "Até R$ 5 Mi",
      "R$ 5 a 50 Mi",
      "R$ 50 a 200 Mi",
      "R$ 200 a 350 Mi",
      "Mais de R$ 350 Mi",
    ],
  ),
};
