import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FNE_CARD_INFO } from "@/components/FneDashboard/fneCardInfo";

// Trechos em negrito de um ⓘ, na ordem do texto.
const boldTexts = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("b"), (bold) => bold.textContent);

describe("FNE_CARD_INFO", () => {
  // Revisão de conteúdo (14/12/2026): o nome do fundo em negrito e dois
  // parágrafos no ⓘ do ranking, nas duas abas.
  it.each(["quantidade", "valor"] as const)(
    "marca o nome do fundo no ranking (%s)",
    (visao) => {
      const { container } = render(<>{FNE_CARD_INFO[visao].ranking}</>);

      expect(boldTexts(container)).toEqual([
        "Fundo Constitucional de Financiamento do Nordeste (FNE)",
      ]);
      expect(container.querySelectorAll("p")).toHaveLength(2);
    },
  );

  // Revisão de conteúdo (14/12/2026): as três faixas de porte em lista, com o
  // nome da faixa em negrito.
  it.each(["quantidade", "valor"] as const)(
    "lista as faixas de porte populacional (%s)",
    (visao) => {
      const { container } = render(
        <>{FNE_CARD_INFO[visao].portesPopulacionais}</>,
      );

      expect(container.querySelectorAll("li")).toHaveLength(3);
      expect(boldTexts(container)).toEqual([
        "Pequeno porte:",
        "Médio porte:",
        "Grande porte:",
      ]);
    },
  );
});
