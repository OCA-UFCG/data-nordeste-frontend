import type { QgisClass } from "@/features/panelMap/geodataTypes";
import { COMEX_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";

// Classes do mapa municipal da Importação, com os rótulos da seção 19 do Doc
// de revisão dos painéis ("US$" em cada valor, pedido de 14/12/2026). Cores e
// limites são os da Exportação, mas a última classe fica aberta, como pede o
// rótulo "> US$ 1 Bi" do item 3: com a faixa fechada da Exportação, o que
// passasse do topo dela ficaria cinza.
// Semântica do QGIS: a 1ª fechada nos dois lados, as outras abertas embaixo.
// WARNING: o topo é MAX_SAFE_INTEGER e não Infinity (ver cisternasClasses).
const LABELS = [
  "≤ US$ 10 mil",
  "> US$ 10 mil a ≤ US$ 500 mil",
  "> US$ 500 mil a ≤ US$ 1 Mi",
  "> US$ 1 Mi a ≤ US$ 100 Mi",
  "> US$ 100 Mi a ≤ US$ 500 Mi",
  "> US$ 500 Mi a ≤ US$ 1 Bi",
  "> US$ 1 Bi",
];

export const IMPORTACAO_MAP_CLASSES: readonly QgisClass[] =
  COMEX_MAP_CLASSES.map((item, index) => ({
    ...item,
    label: LABELS[index],
    upper: index === LABELS.length - 1 ? Number.MAX_SAFE_INTEGER : item.upper,
  }));
