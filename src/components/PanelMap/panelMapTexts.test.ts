import { describe, expect, it } from "vitest";

import { panelMapImageSource } from "@/components/PanelMap/panelMapTexts";

const SOURCE = "Fonte: IBGE · Data Nordeste";

describe("panelMapImageSource", () => {
  // No chapado não há ladrilho, então o crédito do basemap não existe.
  it("no chapado, a imagem leva só a fonte do dado", () => {
    expect(panelMapImageSource(SOURCE, "satelite", true)).toBe(SOURCE);
  });

  it("sem o flag, mantém o crédito do basemap", () => {
    expect(panelMapImageSource(SOURCE, "padrao", false)).toBe(
      `${SOURCE} · Basemap: © OpenStreetMap contributors`,
    );
  });
});
