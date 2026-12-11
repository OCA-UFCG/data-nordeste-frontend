import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AridezIndexInfo } from "@/components/AridezDashboard/AridezIndexInfo";

describe("AridezIndexInfo", () => {
  it("opens with the index definition", () => {
    const { container } = render(<AridezIndexInfo />);

    expect(container.querySelector("p")).toHaveTextContent(
      /^Índice de Aridez \(IA\) é um indicador climático/,
    );
  });

  it("lists each aridity class as a list item", () => {
    render(<AridezIndexInfo />);

    const items = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent);

    expect(items).toContain("Semiárido: IA entre 0,20 e 0,50;");
    expect(items).toContain("Úmido: IA superior a 0,65.");
  });

  // Feedback dos painéis (10/12/2026): "observar o negrito".
  it("bolds the terms the review marked", () => {
    const { container } = render(<AridezIndexInfo />);
    const bold = [...container.querySelectorAll("b")].map((b) => b.textContent);

    expect(bold).toEqual(
      expect.arrayContaining([
        "Índice de Aridez",
        "0 a 1",
        "áreas suscetíveis à desertificação",
        "inferior a 0,65",
        "Obs.:",
      ]),
    );
  });

  it("keeps the observation about coastal areas verbatim", () => {
    render(<AridezIndexInfo />);

    expect(
      screen.getByText(/Os campos com valor/).closest("p"),
    ).toHaveTextContent(/^Obs\.: Os campos com valor "sem dados" se referem/);
  });
});
