import { describe, expect, it } from "vitest";
import { inovaSelecaoInfo } from "@/features/panels/inovaCultura/inovaSelecaoInfo";

describe("inovaSelecaoInfo", () => {
  it("explica a taxa com os habilitados e os selecionados do recorte", () => {
    expect(
      inovaSelecaoInfo({
        habilitados: 74,
        selecionados: 11,
        selecaoEntreHabilitados: (11 / 74) * 100,
      }),
    ).toBe(
      "Dos 74 projetos que cumpriram os requisitos para participar da seleção, 11 foram escolhidos para receber o financiamento (14,86%).",
    );
  });

  it("usa o singular com um habilitado e um selecionado", () => {
    expect(
      inovaSelecaoInfo({
        habilitados: 1,
        selecionados: 1,
        selecaoEntreHabilitados: 100,
      }),
    ).toBe(
      "Do 1 projeto que cumpriu os requisitos para participar da seleção, 1 foi escolhido para receber o financiamento (100,00%).",
    );
  });

  it("diz que nenhum foi escolhido quando há habilitados e nenhum selecionado", () => {
    expect(
      inovaSelecaoInfo({
        habilitados: 3,
        selecionados: 0,
        selecaoEntreHabilitados: 0,
      }),
    ).toBe(
      "Dos 3 projetos que cumpriram os requisitos para participar da seleção, nenhum foi escolhido para receber o financiamento (0,00%).",
    );
  });

  it("não monta a conta quando o recorte não tem habilitados", () => {
    expect(
      inovaSelecaoInfo({
        habilitados: 0,
        selecionados: 0,
        selecaoEntreHabilitados: null,
      }),
    ).toBe(
      "Nenhum projeto deste recorte cumpriu os requisitos para participar da seleção.",
    );
  });
});
