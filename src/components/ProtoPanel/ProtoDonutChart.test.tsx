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
      centerValue="1,3 Mi"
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

// Nordeste em 2022 (Figma do nível de instrução): número e % de cada nível.
const NIVEL_SLICES = [
  {
    key: "sem",
    label: "Fundamental incompleto",
    value: 15_410_166,
    color: "#943D0C",
  },
  {
    key: "sup",
    label: "Superior completo",
    value: 4_494_747,
    color: "#5BC6E8",
  },
];

const NIVEL_CHART = {
  variant: "center",
  label: "Adultos por nível de instrução",
  slices: NIVEL_SLICES,
  centerValue: "19,9 Mi",
  centerCaption: "adultos",
  valueLabel: "Adultos",
  formatValue: (value: number) => value.toLocaleString("pt-BR"),
  formatShare: (share: number) => `${share.toFixed(2).replace(".", ",")}%`,
} as const;

const renderAmountTable = () =>
  render(<ProtoDonutChart {...NIVEL_CHART} legend="table" tableAmounts />);

const renderShareTable = () =>
  render(<ProtoDonutChart {...NIVEL_CHART} legend="table" />);

describe("ProtoDonutChart legend table with tableAmounts", () => {
  beforeEach(() => stubChartWidth(1232));
  afterEach(() => vi.unstubAllGlobals());

  it("writes the amount and the two-decimal share in the svg table", () => {
    const { container } = renderAmountTable();
    const svg = container.querySelector("svg");

    expect(svg).toHaveTextContent("15.410.166");
    expect(svg).toHaveTextContent("77,42%");
    expect(svg).toHaveAttribute("viewBox", "0 0 1232 346");
  });

  it("draws a divider between rows but not after the last one", () => {
    const { container } = renderAmountTable();

    expect(container.querySelectorAll("svg line")).toHaveLength(1);
  });

  it("keeps the share-only table without amounts when not opted in", () => {
    const { container } = renderShareTable();

    expect(container.querySelector("svg")).not.toHaveTextContent("15.410.166");
    expect(screen.getByText("77,4%")).toBeInTheDocument();
    expect(container.querySelectorAll("svg line")).toHaveLength(0);
  });
});
