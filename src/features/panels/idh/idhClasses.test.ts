import { describe, expect, it } from "vitest";
import {
  describeIdhClass,
  idhClassFor,
  idhMapTooltipValues,
  rankIdhStates,
} from "@/features/panels/idh/idhClasses";
import type { IdhPanelData } from "@/features/panels/idh/idhPanel";

const point = (ano: number, idh: number) => ({
  ano,
  idh,
  idhAjustado: 0.5,
  gini: 0.55,
  rendaPerCapita: 467.43,
  rendimento: 934.08,
});

const panelData = (uf?: string): IdhPanelData => ({
  filters: { ano: 2021, visao: "geral", ...(uf ? { uf } : {}) },
  yearRange: { first: 2012, last: 2021 },
  ufs: [
    { sigla: "CE", nome: "Ceará" },
    { sigla: "MA", nome: "Maranhão" },
  ],
  serie: [point(2020, 0.69), point(2021, 0.734)],
  mapa: [],
  sexo: [],
  cor: [],
});

describe("idhClassFor", () => {
  it("puts a class boundary in the upper class, as the PNUD does", () => {
    expect(idhClassFor(0.699).label).toBe("Médio");
    expect(idhClassFor(0.7).label).toBe("Alto");
    expect(idhClassFor(0.8).label).toBe("Muito alto");
  });
});

describe("rankIdhStates", () => {
  it("orders states from the highest IDH and colours each by its class", () => {
    const ranked = rankIdhStates([
      { code: "MA", name: "Maranhão", uf: "MA", value: 0.676 },
      { code: "CE", name: "Ceará", uf: "CE", value: 0.734 },
    ]);

    expect(ranked).toEqual([
      { code: "CE", label: "Ceará", value: 0.734, color: "#00bd47" },
      { code: "MA", label: "Maranhão", value: 0.676, color: "#ffbe20" },
    ]);
  });
});

describe("describeIdhClass", () => {
  it("names the selected state and the class of its IDH in the chosen year", () => {
    expect(describeIdhClass(panelData("CE"))).toBe("Ceará · faixa alto");
  });

  it("stays empty for the Northeast average", () => {
    expect(describeIdhClass(panelData())).toBeUndefined();
  });
});

describe("idhMapTooltipValues", () => {
  // 2024 no gamma: no shapefile, CE e PE são os dois 0,77 e empatavam em 2º.
  const mapa2024 = [
    { code: "RN", name: "Rio Grande do Norte", uf: "RN", value: 0.778 },
    { code: "CE", name: "Ceará", uf: "CE", value: 0.773 },
    { code: "PE", name: "Pernambuco", uf: "PE", value: 0.767 },
  ];
  const filters = { ano: 2024, visao: "geral" } as const;

  it("gives the map the three-decimal IDH the ranking uses", () => {
    const values = idhMapTooltipValues({ mapa: mapa2024, filters }, 2024);

    expect(values?.get("CE")).toBe(0.773);
    expect(values?.get("PE")).toBe(0.767);
  });

  it("returns nothing while the data is from another year or empty", () => {
    expect(idhMapTooltipValues({ mapa: mapa2024, filters }, 2021)).toBe(
      undefined,
    );
    expect(idhMapTooltipValues({ mapa: [], filters }, 2024)).toBe(undefined);
  });
});
