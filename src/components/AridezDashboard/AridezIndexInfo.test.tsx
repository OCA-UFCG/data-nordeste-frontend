import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AridezIndexInfo } from "@/components/AridezDashboard/AridezIndexInfo";

describe("AridezIndexInfo", () => {
  it("highlights the defined term", () => {
    render(<AridezIndexInfo />);

    expect(
      screen.getByText("Índice de Aridez", { selector: "b" }),
    ).toBeInTheDocument();
  });

  it("lists each aridity class as a list item", () => {
    render(<AridezIndexInfo />);

    const items = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent);

    expect(items).toContain("Semiárido: IA entre 0,20 e 0,50;");
  });

  it("keeps the observation about coastal areas verbatim", () => {
    render(<AridezIndexInfo />);

    expect(screen.getByText("Obs.:").parentElement).toHaveTextContent(
      'Obs.: Os campos com valor "sem dados"',
    );
  });
});
