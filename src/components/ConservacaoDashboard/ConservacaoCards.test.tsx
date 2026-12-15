import { hectaresSubtitle } from "@/components/ConservacaoDashboard/ConservacaoLayout";
import { describe, expect, it } from "vitest";
import {
  acumuladoSubtitle,
  decadeTicks,
} from "@/components/ConservacaoDashboard/ConservacaoAcumuladoCard";
import { conservacaoBarRows } from "@/components/ConservacaoDashboard/ConservacaoBarCard";
import { conservacaoBigNumbers } from "@/components/ConservacaoDashboard/ConservacaoBigNumbers";
import { planoSlices } from "@/components/ConservacaoDashboard/ConservacaoPlanoCard";
import { formatHectares } from "@/components/ConservacaoDashboard/conservacaoTheme";
import { emptyConservacaoPanel } from "@/features/panels/conservacao/conservacaoPanel";

const PANEL = {
  ...emptyConservacaoPanel({ ano: 0, area: "nordeste" }),
  resumo: { total: 738, areaHa: 25058850.15 },
  plano: { sim: 140, nao: 473, semInfo: 125 },
  acumulado: [
    { ano: 1946, areaHa: 38919.01 },
    { ano: 2025, areaHa: 25058850.15 },
  ],
};

describe("cards das Unidades de Conservação", () => {
  it("formata hectares como o Figma", () => {
    expect(formatHectares(2633545.61)).toBe("2,63 Mi");
    expect(formatHectares(823830)).toBe("823,83 mil");
  });

  it("números de destaque por extenso com lugar e ano", () => {
    const [total, area] = conservacaoBigNumbers(PANEL, "Nordeste");

    expect(total.value).toBe("738");
    expect(area.value).toBe("25.058.850");
    expect(area.caption).toBe("Nordeste · todos os anos");
  });

  it("números de destaque vazios sem UC no recorte", () => {
    const [total] = conservacaoBigNumbers(
      { ...PANEL, resumo: null },
      "Recife (PE)",
    );

    expect(total.value).toBeNull();
  });

  it("rosca na ordem Sim, Não, Sem informação com as cores do Figma", () => {
    expect(planoSlices(PANEL)).toEqual([
      { key: "sim", label: "Sim", value: 140, color: "#97B42E" },
      { key: "nao", label: "Não", value: 473, color: "#F5791A" },
      { key: "semInfo", label: "Sem informação", value: 125, color: "#7E797B" },
    ]);
  });

  it("subtítulo do acumulado com o período lido dos dados", () => {
    expect(acumuladoSubtitle(PANEL, "Nordeste")).toBe(
      "Nordeste · em hectares, 1946 a 2025",
    );
    expect(acumuladoSubtitle({ ...PANEL, acumulado: [] }, "Nordeste")).toBe(
      "Nordeste · em hectares",
    );
    expect(
      acumuladoSubtitle(
        { ...PANEL, acumulado: [{ ano: 2004, areaHa: 419.52 }] },
        "Campina Grande (PB)",
      ),
    ).toBe("Campina Grande (PB) · em hectares, 2004");
  });

  it("marca as décadas dentro do período", () => {
    expect(decadeTicks(1946, 2025)).toEqual([
      1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020,
    ]);
  });

  it("sem década no período, marca o primeiro e o último ano", () => {
    expect(decadeTicks(2021, 2025)).toEqual([2021, 2025]);
    expect(decadeTicks(2004, 2004)).toEqual([2004]);
  });

  it("cards de barras levam a unidade no subtítulo", () => {
    expect(hectaresSubtitle("Nordeste", undefined)).toBe(
      "Nordeste · em hectares · todos os anos",
    );
  });

  it("marca de 20 em 20 anos no celular", () => {
    expect(decadeTicks(1946, 2025, 20)).toEqual([1950, 1970, 1990, 2010]);
  });

  it("barras levam a área e a cor do card", () => {
    expect(
      conservacaoBarRows([{ label: "Parque", areaHa: 3782170.88 }], "#596E1D"),
    ).toEqual([{ label: "Parque", value: 3782170.88, color: "#596E1D" }]);
  });
});
