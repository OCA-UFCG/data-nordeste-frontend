import { describe, expect, it } from "vitest";

import {
  areaStatesFileFor,
  areaStatesOutsideFileFor,
  featureFileFor,
} from "@/features/panelMap/geodataFiles";

describe("featureFileFor", () => {
  it.each(["pib", "demografia", "idh"] as const)(
    "%s lê o GeoJSON do próprio indicador",
    (indicator) => {
      expect(featureFileFor(indicator)).toBe(`vector/${indicator}.geojson`);
    },
  );

  it.each(["aridez", "valores"] as const)(
    "%s lê a malha municipal sem valores",
    (indicator) => {
      expect(featureFileFor(indicator)).toBe("vector/municipios.geojson");
    },
  );

  it("valores por estado lê os estados recortados pela área", () => {
    expect(featureFileFor("valores", "sudene")).toBe(
      "vector/estados_sudene.geojson",
    );
  });

  it("a área de estado não muda os indicadores com arquivo próprio", () => {
    expect(featureFileFor("pib", "sudene")).toBe("vector/pib.geojson");
  });
});

describe("areaStatesFileFor", () => {
  it.each(["nordeste", "semiarido", "caatinga", "sudene"] as const)(
    "%s lê os estados recortados pela própria área",
    (area) => {
      expect(areaStatesFileFor(area)).toBe(`vector/estados_${area}.geojson`);
    },
  );

  it("a parte de fora da área tem arquivo próprio", () => {
    expect(areaStatesOutsideFileFor("sudene")).toBe(
      "vector/estados_fora_sudene.geojson",
    );
  });
});
