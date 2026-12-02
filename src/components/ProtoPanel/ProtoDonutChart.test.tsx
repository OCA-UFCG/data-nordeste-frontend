import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProtoDonutChart } from "@/components/ProtoPanel/ProtoDonutChart";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";

// Valores do Figma do card de cisternas: 86,7%, 12,7% e 0,6%.
const USO_SLICES = [
  {
    key: "humano",
    label: "Abastecimento humano",
    value: 1_108_343,
    color: "#35B2DB",
    textColor: "#1B1A1C",
  },
  {
    key: "animais",
    label: "Irrigação e dessedentação de animais",
    value: 162_612,
    color: "#1A6184",
    textColor: "#FFFFFF",
  },
  {
    key: "escolas",
    label: "Atividades escolares",
    value: 7_894,
    color: "#F99C07",
    textColor: "#1B1A1C",
  },
];

const renderLateral = () =>
  render(
    <ProtoDonutChart
      variant="center"
      label="Cisternas por uso"
      slices={USO_SLICES}
      centerValue="1,3 mi"
      centerCaption="cisternas"
      valueLabel="Cisternas"
      formatValue={(value) => value.toLocaleString("pt-BR")}
      formatShare={(share) => `${share.toFixed(2)}%`}
      legend="side"
    />,
  );

describe("ProtoDonutChart legend side", () => {
  beforeEach(() => stubChartWidth(596));
  afterEach(() => vi.unstubAllGlobals());

  it("draws no percentage on the arcs and puts each share in its own legend text", () => {
    renderLateral();

    expect(screen.getByText("86,7%")).toBeInTheDocument();
    expect(screen.getByText("12,7%")).toBeInTheDocument();
    expect(screen.getByText("0,6%")).toBeInTheDocument();
    expect(screen.queryByText("87%")).toBeNull();
  });

  it("keeps the full long label in the legend, not truncated", () => {
    renderLateral();

    expect(
      screen.getByText("Irrigação e dessedentação de animais"),
    ).toBeInTheDocument();
  });
});
