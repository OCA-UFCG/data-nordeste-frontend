import { describe, expect, it } from "vitest";
import { IMUNIZACAO_INFO } from "@/components/ImunizacaoDashboard/imunizacaoTexts";

describe("IMUNIZACAO_INFO", () => {
  // Feedback dos painéis (12/2026): "Observar o enter e negrito".
  it("splits the target-group info in two paragraphs with two terms in bold", () => {
    const [comparacao, multifaixa] = IMUNIZACAO_INFO.publicos;

    expect(comparacao).toContainEqual({ bold: "doses de vacinas aplicadas" });
    expect(comparacao).toContainEqual({ bold: "meta de vacinação" });
    expect(multifaixa).toEqual([
      expect.stringMatching(/^A categoria multifaixa etária/),
    ]);
  });
});
