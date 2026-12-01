import { describe, expect, it } from "vitest";
import { vacinasAusentesNoAno } from "@/features/panels/imunizacao/imunizacaoRows";

describe("vacinasAusentesNoAno", () => {
  it("lista as vacinas que o banco não traz em 2023", () => {
    expect(vacinasAusentesNoAno(2023)).toEqual([
      "Influenza",
      "Hepatite B (<= 1 dia)",
      "Hepatite B (<= 2 dias)",
    ]);
  });

  it("não lista nada nos anos completos", () => {
    expect(vacinasAusentesNoAno(2024)).toEqual([]);
    expect(vacinasAusentesNoAno(2025)).toEqual([]);
  });
});
