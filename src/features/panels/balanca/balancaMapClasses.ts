import type { QgisClass } from "@/features/panelMap/geodataTypes";

/**
 * Classes do mapa da corrente comercial por município, com as faixas pedidas
 * na revisão de conteúdo (Lucianna, 11/12/2026). Antes o mapa usava as do
 * painel de Exportação (`EXPORTACAO_MAP_CLASSES`), que seguem como estão.
 * Semântica do QGIS: a 1ª fechada nos dois lados (o US$ 0 de quem não operou
 * cai nela), as outras abertas embaixo; a última não tem teto.
 * TODO: as cores ainda são as da Exportação; o ponto 3 do feedback pede as do
 * `.qgz` novo da balança no Drive.
 *
 * @example BALANCA_MAP_CLASSES[3].label // "> US$ 1 Mi a ≤ US$ 100 Mi"
 */
export const BALANCA_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 1e4, label: "≤ US$ 10 mil", color: "#FFF7ED" },
  {
    lower: 1e4,
    upper: 5e5,
    label: "> US$ 10 mil a ≤ US$ 500 mil",
    color: "#FCD9AC",
  },
  {
    lower: 5e5,
    upper: 1e6,
    label: "> US$ 500 mil a ≤ US$ 1 Mi",
    color: "#F79339",
  },
  {
    lower: 1e6,
    upper: 1e8,
    label: "> US$ 1 Mi a ≤ US$ 100 Mi",
    color: "#E65E10",
  },
  {
    lower: 1e8,
    upper: 5e8,
    label: "> US$ 100 Mi a ≤ US$ 500 Mi",
    color: "#BE4610",
  },
  {
    lower: 5e8,
    upper: 1e9,
    label: "> US$ 500 Mi a ≤ US$ 1 Bi",
    color: "#7A3014",
  },
  {
    lower: 1e9,
    upper: Number.MAX_SAFE_INTEGER,
    label: "> US$ 1 Bi",
    color: "#421608",
  },
];
