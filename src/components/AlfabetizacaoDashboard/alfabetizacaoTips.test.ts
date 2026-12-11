import { describe, expect, it } from "vitest";
import {
  colunaTip,
  estadoTip,
  faixaTip,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoTips";

// Feedback dos painéis (12/2026): os gráficos da alfabetização não respondiam
// ao mouse e não mostravam os valores absolutos.
describe("alfabetizacaoTips", () => {
  it("shows the column rate, its people and the reference population", () => {
    const tip = colunaTip({
      grupo: "Quilombolas",
      label: "Alfabetizados",
      color: "#F79339",
      value: 78.4,
      pessoas: 541_313,
      populacao: 690_459,
    });

    expect(tip).toEqual({
      title: "Quilombolas",
      rows: [
        { color: "#F79339", label: "Alfabetizados", value: "78,4%" },
        { color: "transparent", label: "Pessoas", value: "541.313" },
        {
          color: "transparent",
          label: "População de 15 anos ou mais",
          value: "690.459",
        },
      ],
    });
  });

  it("shows the state rate with the literate and the reference population", () => {
    const tip = estadoTip(
      {
        sigla: "BA",
        nome: "Bahia",
        alfabetizados: 8166,
        populacao: 10_000,
        taxa: 81.7,
        taxaMapa: 81.66,
      },
      "#FFBE20",
    );

    expect(tip.title).toBe("Bahia");
    expect(tip.rows.map(({ value }) => value)).toEqual([
      "81,7%",
      "8.166",
      "10.000",
    ]);
  });

  it("shows both sexes of an age group, with a dash when there is no rate", () => {
    const tip = faixaTip(
      {
        faixa: "15 a 19 anos",
        homens: 95,
        mulheres: null,
        pessoas: {
          homens: { alfabetizados: 95, populacao: 100 },
          mulheres: { alfabetizados: 0, populacao: 0 },
        },
      },
      { homens: "#DD7402", mulheres: "#D65384" },
    );

    expect(tip.rows.map(({ label, value }) => `${label}: ${value}`)).toEqual([
      "Homens: 95,0%",
      "Mulheres: –",
      "Homens alfabetizados: 95",
      "Mulheres alfabetizadas: 0",
    ]);
  });
});
