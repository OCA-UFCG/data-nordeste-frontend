import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ImunizacaoAnoAviso } from "@/components/ImunizacaoDashboard/ImunizacaoAnoAviso";

describe("ImunizacaoAnoAviso", () => {
  it("avisa quais vacinas faltam em 2023", () => {
    render(<ImunizacaoAnoAviso ano={2023} />);

    expect(screen.getByRole("note").textContent).toContain(
      "os dados de 2023 não trazem Influenza, Hepatite B (<= 1 dia) e Hepatite B (<= 2 dias).",
    );
  });

  it("não aparece num ano completo", () => {
    const { container } = render(<ImunizacaoAnoAviso ano={2025} />);

    expect(container.innerHTML).toBe("");
  });
});
