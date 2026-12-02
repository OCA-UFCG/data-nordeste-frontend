import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { ProtoDonutChart } from "@/components/ProtoPanel/ProtoDonutChart";
import { ProtoGauge } from "@/components/ProtoPanel/ProtoGauge";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { ProtoLineChart } from "@/components/ProtoPanel/ProtoLineChart";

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

  it("writes the value over every column of a group", () => {
    renderColumns(true);

    expect(screen.getByText("27.7%")).toBeInTheDocument();
    expect(screen.getByText("38.3%")).toBeInTheDocument();
  });

  it("drops the grouped value labels that do not fit the column", () => {
    render(
      <ProtoColumnChart
        label="Famílias e pessoas"
        groups={["2022", "2023", "2024", "2025", "2026"].map((label) => ({
          label,
          values: [26928, 28642],
        }))}
        series={SERIES}
        valueLabel="Em situação de rua"
        formatValue={(value) => `${value} pessoas em situação de rua`}
        formatTick={format}
        showValues
        height={220}
      />,
    );

    expect(screen.queryByText("28642 pessoas em situação de rua")).toBeNull();
  });
});

const PERFIL = [
  {
    key: "criancas",
    label: "Crianças",
    color: "#F5791A",
    values: [1561, null, null, 500, null],
  },
  {
    key: "pcd",
    label: "PCDs",
    color: "#E5333F",
    values: [515, 782, 1367, 1879, 1821],
  },
];

describe("ProtoLineChart", () => {
  const renderLines = () =>
    render(
      <ProtoLineChart
        label="Crianças e PCDs"
        categories={["2022", "2023", "2024", "2025", "2026"]}
        series={PERFIL}
        valueLabel="Em situação de rua"
        formatValue={(value) => `${value} pessoas`}
        formatTick={String}
        height={220}
      />,
    );

  it("draws a curve only for the series with consecutive years", () => {
    const { container } = renderLines();

    expect(container.querySelectorAll("svg path")).toHaveLength(1);
    expect(screen.getAllByRole("img")).toHaveLength(7);
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  it("opens the tooltip when a marker gets the keyboard focus", () => {
    renderLines();

    fireEvent.focus(
      screen.getByRole("img", { name: "Crianças · 2025: 500 pessoas" }),
    );

    expect(screen.getByText("Crianças · 2025")).toBeInTheDocument();
    expect(screen.getByRole("tooltip")).toHaveTextContent("500 pessoas");
  });

  it("hides a series from the legend", () => {
    renderLines();

    fireEvent.click(screen.getByRole("button", { name: "PCDs" }));

    expect(screen.getAllByRole("img")).toHaveLength(2);
  });
});

describe("ProtoDonutChart", () => {
  const renderDonut = () =>
    render(
      <ProtoDonutChart
        variant="list"
        label="Famílias por faixa de renda"
        slices={[
          {
            key: "acima",
            label: "Acima de meio salário",
            value: 4865,
            color: "#E482A9",
          },
          { key: "baixa", label: "Baixa renda", value: 2135, color: "#AA2C51" },
          { key: "pobreza", label: "Pobreza", value: 49266, color: "#76253C" },
        ]}
        valueLabel="Famílias"
        formatValue={String}
        formatShare={(share) => `${share.toFixed(2)}%`}
      />,
    );

  it("draws one arc per slice and lists the amounts", () => {
    const { container } = renderDonut();

    expect(container.querySelectorAll("svg path")).toHaveLength(3);
    expect(screen.getByText("49266 (87.56%)")).toBeInTheDocument();
    expect(screen.getByText("Baixa renda")).toBeInTheDocument();
  });

  it("shows the slice in the tooltip on hover", () => {
    renderDonut();

    fireEvent.pointerEnter(
      screen.getByRole("img", { name: "Pobreza: 49266 (87.56%)" }),
      { clientX: 10, clientY: 10 },
    );

    expect(screen.getByRole("tooltip")).toHaveTextContent("Pobreza");
    expect(screen.getByRole("tooltip")).toHaveTextContent("49266 (87.56%)");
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

describe("ProtoHBarChart no celular", () => {
  const larguraDaBarra = (
    valueRoom: number | { wide: number; narrow: number },
  ) => {
    const { container } = render(
      <ProtoHBarChart
        label="Destinos"
        rows={[{ label: "China", value: 990.83e6, color: "#BF1621" }]}
        valueLabel="Valor FOB"
        formatValue={format}
        valueRoom={valueRoom}
      />,
    );

    return Number(container.querySelector("svg rect")?.getAttribute("width"));
  };

  beforeEach(() => stubChartWidth(360));

  // Regressão (02/12/2026): "$990,83 Mi" saía cortado na borda do card.
  it("guarda o espaço do valor com { wide, narrow }", () => {
    expect(larguraDaBarra({ wide: 84, narrow: 72 })).toBeLessThan(
      larguraDaBarra(84),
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
