import { describe, expect, it } from "vitest";
import {
  IMUNIZACAO_INFO,
  IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS,
  IMUNIZACAO_SAIBA_MAIS_SUMMARY,
  IMUNIZACAO_SAIBA_MAIS_TITLE,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";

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

  // O card de vacinas não tem mais a linha tracejada de 100%.
  it("does not mention the dashed line in the vaccine info", () => {
    expect(IMUNIZACAO_INFO.vacinas).not.toMatch(/tracejada/);
  });
});

describe("Saiba mais da imunização", () => {
  // Feedback dos painéis (12/2026): título curto e o texto em cinco
  // parágrafos; o primeiro é o resumo.
  it("uses the feedback wording in five paragraphs", () => {
    expect(IMUNIZACAO_SAIBA_MAIS_TITLE).toBe("Saiba mais");
    expect(IMUNIZACAO_SAIBA_MAIS_SUMMARY).toMatch(
      /^A imunização é o processo de proteção do organismo/,
    );
    expect(IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS).toHaveLength(4);
    expect(IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS[3]).toMatch(
      /^O acompanhamento desses indicadores/,
    );
  });

  // O documento tem espaços duplos ("políticas públicas  de").
  it("has no double spaces copied from the document", () => {
    const copy = [
      IMUNIZACAO_SAIBA_MAIS_SUMMARY,
      ...IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS,
    ].join(" ");

    expect(copy).not.toMatch(/ {2}/);
  });
});
