import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";

afterEach(() => {
  vi.unstubAllGlobals();
});

const renderEvolucao = () =>
  render(
    <ProtoColumnChart
      label="Evolução"
      groups={[{ label: "2020", values: [1_160_120] }]}
      series={[{ key: "total", label: "Cisternas", color: "#2F6F8F" }]}
      valueLabel="Cisternas"
      formatValue={(value) => value.toLocaleString("pt-BR")}
      formatTick={(value) => String(value)}
      formatLabel={() => "1,16 mi"}
      showValues
      height={220}
    />,
  );

describe("ProtoColumnChart value labels", () => {
  it("uses formatLabel over formatValue for the values above the columns", () => {
    stubChartWidth(393);

    renderEvolucao();

    expect(screen.getByText("1,16 mi")).toBeInTheDocument();
    expect(screen.queryByText("1.160.120")).toBeNull();
  });

  it("falls back to formatValue when no formatLabel is given", () => {
    stubChartWidth(640);

    render(
      <ProtoColumnChart
        label="Evolução"
        groups={[{ label: "2020", values: [1_160_120] }]}
        series={[{ key: "total", label: "Cisternas", color: "#2F6F8F" }]}
        valueLabel="Cisternas"
        formatValue={(value) => value.toLocaleString("pt-BR")}
        formatTick={(value) => String(value)}
        showValues
        height={220}
      />,
    );

    expect(screen.getByText("1.160.120")).toBeInTheDocument();
  });
});

const GRID_STROKE = "#e6e3e4";
const BASELINE_STROKE = "#bdbabc";

const renderGridChart = (showGrid?: boolean) =>
  render(
    <ProtoColumnChart
      label="Evolução"
      groups={[
        { label: "2020", values: [1_000] },
        { label: "2021", values: [2_000] },
      ]}
      series={[{ key: "total", label: "Cisternas", color: "#2F6F8F" }]}
      valueLabel="Cisternas"
      formatValue={(value) => String(value)}
      formatTick={(value) => String(value)}
      showGrid={showGrid}
      height={220}
    />,
  );

describe("ProtoColumnChart grid", () => {
  it("desenha uma linha de grade por marca do eixo por padrão", () => {
    stubChartWidth(640);

    const { container } = renderGridChart();
    const strokes = [...container.querySelectorAll("line")].map((line) =>
      line.getAttribute("stroke"),
    );

    expect(
      strokes.filter((stroke) => stroke === GRID_STROKE).length,
    ).toBeGreaterThan(0);
    expect(strokes).toContain(BASELINE_STROKE);
  });

  it("com showGrid={false} desenha só a linha de zero e mantém os rótulos", () => {
    stubChartWidth(640);

    const { container } = renderGridChart(false);
    const strokes = [...container.querySelectorAll("line")].map((line) =>
      line.getAttribute("stroke"),
    );

    expect(strokes).toEqual([BASELINE_STROKE]);
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
