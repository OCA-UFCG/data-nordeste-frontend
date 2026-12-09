import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProtoPieChart } from "@/components/ProtoPanel/ProtoPieChart";

// Porte empresarial do Figma do FNE, com uma fatia zero ("Médio 0%").
const SLICES = [
  { key: "grande", label: "Grande", value: 1, color: "#D29EFF" },
  { key: "medio", label: "Médio", value: 0, color: "#966400" },
  { key: "mini", label: "Mini", value: 3, color: "#BBE880" },
];

const renderPie = () =>
  render(
    <ProtoPieChart
      label="Percentual de contratações por porte empresarial"
      slices={SLICES}
      valueLabel="Contratações"
      formatValue={(value) => String(value)}
      formatShare={(share) => `${share}%`}
    />,
  );

describe("ProtoPieChart", () => {
  it("lista toda fatia na legenda, mas só desenha as que têm valor", () => {
    renderPie();

    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(
      ["Grande25%", "Médio0%", "Mini75%"],
    );
    expect(screen.getAllByRole("img").map((wedge) => wedge.ariaLabel)).toEqual([
      "Grande: 1 (25%)",
      "Mini: 3 (75%)",
    ]);
  });

  it("abre o tooltip com o valor e a fatia ao focar", () => {
    renderPie();
    fireEvent.focus(screen.getByRole("img", { name: /Mini/ }));

    expect(screen.getByRole("tooltip").textContent).toContain("3 (75%)");
  });
});
