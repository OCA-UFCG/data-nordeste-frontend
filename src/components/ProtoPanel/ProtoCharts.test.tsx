import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { ProtoGauge } from "@/components/ProtoPanel/ProtoGauge";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";

beforeEach(() => stubChartWidth(640));

afterEach(() => {
  vi.unstubAllGlobals();
});

const format = (value: number) => `${value}%`;

const SERIES = [
  { key: "branca", label: "Branca", color: "#D65384" },
  { key: "parda", label: "Parda", color: "#F99C07" },
];

const GROUPS = [
  { label: "15 a 19 anos", values: [2.2, 2.4] },
  { label: "60 anos ou mais", values: [27.7, 38.3] },
];

const renderColumns = (showValues = false) =>
  render(
    <ProtoColumnChart
      label="Taxa por cor ou raça"
      groups={GROUPS}
      series={SERIES}
      valueLabel="Taxa de analfabetismo"
      formatValue={format}
      formatTick={format}
      showValues={showValues}
      height={220}
    />,
  );

const columns = (container: HTMLElement) =>
  container.querySelectorAll("svg rect");

describe("ProtoColumnChart", () => {
  it("draws one column per value, with the group labels", () => {
    const { container } = renderColumns();

    expect(columns(container)).toHaveLength(4);
    expect(screen.getByText("60 anos ou mais")).toBeInTheDocument();
  });

  it("hides a series from the legend", () => {
    const { container } = renderColumns();

    fireEvent.click(screen.getByRole("button", { name: "Branca" }));

    expect(columns(container)).toHaveLength(2);
  });

  it("names the series and the group in the tooltip", () => {
    const { container } = renderColumns();

    fireEvent.pointerEnter(columns(container)[3], {
      clientX: 10,
      clientY: 10,
    });

    expect(screen.getByText("Parda · 60 anos ou mais")).toBeInTheDocument();
    expect(screen.getByText("38.3%")).toBeInTheDocument();
  });

  it("has no legend with a single series", () => {
    render(
      <ProtoColumnChart
        label="Não alfabetizados"
        groups={[{ label: "2022", values: [6.1] }]}
        series={[SERIES[0]]}
        valueLabel="Pessoas"
        formatValue={(value) => `${value} mi`}
        formatTick={format}
        showValues
        height={220}
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("6.1 mi")).toBeInTheDocument();
  });

  it("paints each column in its group color and names the class in the tooltip", () => {
    const { container } = render(
      <ProtoColumnChart
        label="Evolução do IDHM"
        groups={[
          {
            label: "1991",
            values: [0.42],
            color: "#BF1621",
            hint: "Muito baixo",
          },
          { label: "2010", values: [0.77], color: "#00BD47", hint: "Alto" },
        ]}
        series={[SERIES[0]]}
        valueLabel="IDHM"
        formatValue={(value) => String(value)}
        formatTick={format}
        height={220}
      />,
    );

    expect(columns(container)[0]).toHaveAttribute("fill", "#BF1621");
    expect(columns(container)[1]).toHaveAttribute("fill", "#00BD47");

    fireEvent.pointerEnter(columns(container)[1], { clientX: 10, clientY: 10 });

    expect(screen.getByText("2010 · Alto")).toBeInTheDocument();
  });
});

describe("ProtoHBarChart", () => {
  const renderBars = () =>
    render(
      <ProtoHBarChart
        label="Taxa por porte"
        rows={[
          { label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" },
          { label: "2 mil a 5 mil", value: 22.6, color: "#943D0C" },
        ]}
        describeRow={(row) => `Municípios com ${row.label} habitantes`}
        valueLabel="Taxa de analfabetismo"
        formatValue={format}
        reference={{ value: 7, caption: "Taxa média nacional: 7%" }}
      />,
    );

  it("draws the bars, their values and the reference caption", () => {
    const { container } = renderBars();

    expect(container.querySelectorAll("svg rect")).toHaveLength(2);
    expect(screen.getByText("22.6%")).toBeInTheDocument();
    expect(screen.getByText("Taxa média nacional: 7%")).toBeInTheDocument();
    expect(container.querySelector("line[stroke-dasharray]")).not.toBeNull();
  });

  it("describes the row in the tooltip", () => {
    const { container } = renderBars();

    fireEvent.pointerEnter(container.querySelectorAll("svg g")[1], {
      clientX: 10,
      clientY: 10,
    });

    expect(
      screen.getByText("Municípios com 2 mil a 5 mil habitantes"),
    ).toBeInTheDocument();
  });

  it("writes the optional note after the value, only where it exists", () => {
    const { container } = render(
      <ProtoHBarChart
        label="Cobertura por imunobiológico"
        rows={[
          { label: "BCG", value: 102.9, color: "#FD6C76" },
          { label: "Hepatite B", value: 72.9, color: "#FD6C76" },
        ]}
        valueLabel="Cobertura vacinal"
        formatValue={format}
        note={(row) => (row.label === "BCG" ? "(Meta: 90%)" : null)}
        valueRoom={122}
      />,
    );

    expect(container.querySelectorAll("svg tspan")).toHaveLength(1);
    expect(container.querySelector("svg tspan")).toHaveTextContent(
      "(Meta: 90%)",
    );
  });
});

describe("ProtoGauge", () => {
  it("reads the value for screen readers and paints the share", () => {
    const { container } = render(
      <ProtoGauge
        label="Progresso da meta de alfabetização: 85,8%"
        value={85.8}
        max={100}
        color="#FFBE20"
        valueText="85,8%"
        minText="0%"
        maxText="100%"
      />,
    );

    expect(
      screen.getByRole("img", {
        name: "Progresso da meta de alfabetização: 85,8%",
      }),
    ).toBeInTheDocument();
    expect(
      container.querySelectorAll("path")[1].getAttribute("stroke-dasharray"),
    ).toBe("269.5 314.2");
  });
});
