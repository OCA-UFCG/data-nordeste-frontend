import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import {
  IDH_INDICATOR_INFO,
  IDH_MAP_INFO,
} from "@/components/IdhDashboard/idhIndicatorInfo";

const boldTextsOf = (info: ReactNode) => {
  const { container } = render(<div>{info}</div>);

  return Array.from(container.querySelectorAll("b"), (bold) =>
    bold.textContent?.replace(/\s+/g, " ").trim(),
  );
};

// Feedback dos painéis (Lucianna, 14/12/2026): os ⓘ seguem o negrito do Doc.
describe("idhIndicatorInfo", () => {
  it("bolds the IDH definition, its dimensions and its levels", () => {
    expect(boldTextsOf(IDH_MAP_INFO)).toEqual([
      "Índice de Desenvolvimento Humano (IDH)",
      "Programa das Nações Unidas para o Desenvolvimento (PNUD)",
      "0 a 1",
      "1",
      "Educação:",
      "Longevidade:",
      "Renda:",
      "classificado",
      "Muito baixo",
      "Baixo:",
      "Médio:",
      "Alto:",
      "Muito alto:",
    ]);
  });

  it("bolds the key terms of the other indicators", () => {
    expect(boldTextsOf(IDH_INDICATOR_INFO.idhad)).toEqual([
      "Índice de Desenvolvimento Humano ajustado à desigualdade (IDHAD)",
      "IDH",
      "desigualdades internas de um país ou região",
      "0 a 1",
      "IDHAD",
    ]);
    expect(boldTextsOf(IDH_INDICATOR_INFO.gini)).toEqual([
      "Índice de Gini",
      "0 a 1",
      "0 (zero)",
      "igualdade perfeita",
      "1 (um)",
      "desigualdade máxima",
    ]);
    expect(boldTextsOf(IDH_INDICATOR_INFO.renda)).toEqual([
      "Renda per capita",
      "quanto cada pessoa teria",
      "se a renda total de uma região fosse dividida igualmente entre todos os seus habitantes",
    ]);
    expect(boldTextsOf(IDH_INDICATOR_INFO.rend)).toEqual([
      "Renda média dos ocupados",
      "nível de remuneração",
    ]);
  });

  it("keeps the renda sentence readable around the bold", () => {
    const { container } = render(<div>{IDH_INDICATOR_INFO.renda}</div>);

    expect(container.textContent?.replace(/\s+/g, " ")).toContain(
      "em média, se a renda total de uma região fosse dividida igualmente entre todos os seus habitantes, independentemente",
    );
  });
});
