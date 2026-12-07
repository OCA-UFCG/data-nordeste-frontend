import { describe, expect, it } from "vitest";
import { parseImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";

const PERIODOS: PeriodosMensais = {
  anos: [2026, 2025],
  meses: { 2026: [7, 8], 2025: [1, 12] },
};

describe("parseImportacaoFilters", () => {
  it("lê a aba Por produto e a seção", () => {
    expect(
      parseImportacaoFilters({ visao: "produto", secao: "v" }, PERIODOS),
    ).toMatchObject({ ano: 2026, mes: 8, secao: "V", visao: "produto" });
  });

  // A exportação tem a aba Mercado; a importação não.
  it("abre a Geral com uma aba que não existe aqui", () => {
    expect(parseImportacaoFilters({ visao: "mercado" }, PERIODOS).visao).toBe(
      "geral",
    );
  });
});
