import { describe, expect, it } from "vitest";

import { IDH_CARD_SOURCE } from "@/components/IdhDashboard/idhTheme";
import { CHART_IMAGE_TEXT } from "@/features/panels/chartImage";
import { wrapWords } from "@/features/panels/mapPosterText";

// Menor largura da imagem baixada: o big number tem sempre 320 px
// (`MIN_WIDTH` em statImage.ts) e os gráficos no celular ficam com ~324 px.
const NARROWEST_IMAGE_WIDTH = 320;
const OSM_CREDIT = " · Basemap: © OpenStreetMap contributors";

const wrapSourceLine = (text: string): string[] => {
  const { size, weight, maxLines } = CHART_IMAGE_TEXT.source;

  return wrapWords(text, NARROWEST_IMAGE_WIDTH, size, weight, maxLines);
};

describe("IDH_CARD_SOURCE", () => {
  // Regressão do comentário da PR #521: com os nomes completos das
  // instituições, a fonte passava de 3 linhas e terminava em reticências.
  it.each([
    ["sozinha", IDH_CARD_SOURCE],
    ["com o crédito do mapa", `${IDH_CARD_SOURCE}${OSM_CREDIT}`],
  ])("cabe inteira na imagem mais estreita (%s)", (_case, text) => {
    const lines = wrapSourceLine(text);

    expect(lines.join(" ")).toBe(text);
  });
});
