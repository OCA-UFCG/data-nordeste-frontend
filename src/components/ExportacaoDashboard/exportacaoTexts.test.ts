import { describe, expect, it } from "vitest";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_SAIBA_MAIS_TITLE,
} from "@/components/ExportacaoDashboard/exportacaoTexts";

describe("textos da exportação", () => {
  // Feedback dos painéis (12/2026): título curto, como na imunização.
  it("chama a seção de Saiba mais", () => {
    expect(EXPORTACAO_SAIBA_MAIS_TITLE).toBe("Saiba mais");
  });

  // Feedback dos painéis (12/2026): o big number do peso (abas Geral e
  // Produto) deixa o "Quilograma líquido exportado (Kg)".
  it("chama o big number do peso de Peso líquido das exportações", () => {
    expect(EXPORTACAO_CARD_TITLES.kg).toBe("Peso líquido das exportações");
  });
});
