import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoStackedHBarChart } from "@/components/ProtoPanel/ProtoStackedHBarChart";
import type { StackedHBarRow } from "@/features/panels/stackedHBarChart";

beforeEach(() => stubChartWidth(640));

const SERIES = [
  { key: "agua", label: "Com água", color: "#943D0C" },
  { key: "poco", label: "Poço", color: "#FFD65A" },
  { key: "outros", label: "Outros", color: "#1f7a8c" },
];

const ROWS: StackedHBarRow[] = [
  { label: "Juazeiro", values: { agua: 1.2, poco: 0.8, outros: 0 } },
  { label: "Sobral", values: { agua: 0.5, poco: 0.3 } },
];

const format = (value: number) => `${value} mil`;

const renderChart = () =>
  render(
    <ProtoStackedHBarChart
      label="Acesso à água por município"
      rows={ROWS}
      series={SERIES}
      formatValue={format}
      formatTick={(value) => `${value}`}
    />,
  );

describe("ProtoStackedHBarChart", () => {
  it("draws one row per item and one rect per non-zero segment", () => {
    const { container } = renderChart();
    const rects = Array.from(container.querySelectorAll("svg rect"));

    expect(container.querySelectorAll("svg g")).toHaveLength(2);
    expect(rects).toHaveLength(4);
    expect(rects.map((rect) => rect.getAttribute("fill"))).toEqual([
      "#943D0C",
      "#FFD65A",
      "#943D0C",
      "#FFD65A",
    ]);
  });

  it("renders the axis tick labels from formatTick", () => {
    renderChart();

    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("1.5")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("renders the legend labels", () => {
    renderChart();

    expect(screen.getByText("Com água")).toBeInTheDocument();
    expect(screen.getByText("Outros")).toBeInTheDocument();
  });

  it("shows each series value and the total in the tooltip on hover", () => {
    const { container } = renderChart();

    fireEvent.pointerEnter(container.querySelectorAll("svg g")[0], {
      clientX: 10,
      clientY: 10,
    });

    const tooltip = screen.getByRole("tooltip");

    expect(tooltip).toHaveTextContent("Juazeiro");

    // ProtoTooltip põe rótulo e valor em spans separados, sem ":" entre eles.
    expect(tooltip).toHaveTextContent("Com água1.2 mil");
    expect(tooltip).toHaveTextContent("Poço0.8 mil");
    expect(tooltip).toHaveTextContent("Outros0 mil");
    expect(tooltip).toHaveTextContent("Total2 mil");
  });
  it("keeps the tooltip total as the sum of all series when one is hidden", () => {
    const { container } = renderChart();

    fireEvent.click(screen.getByRole("button", { name: "Poço" }));
    fireEvent.pointerEnter(container.querySelectorAll("svg g")[0], {
      clientX: 10,
      clientY: 10,
    });

    // Juazeiro: 1,2 + 0,8 + 0 = 2, mesmo com "Poço" escondido (visível: 1,2).
    expect(screen.getByRole("tooltip")).toHaveTextContent("Total2 mil");
  });

  it("hides a series' segments when its legend item is clicked", () => {
    const { container } = renderChart();

    fireEvent.click(screen.getByRole("button", { name: "Poço" }));

    const fills = Array.from(container.querySelectorAll("svg rect")).map(
      (rect) => rect.getAttribute("fill"),
    );

    expect(fills).toEqual(["#943D0C", "#943D0C"]);
  });
});
