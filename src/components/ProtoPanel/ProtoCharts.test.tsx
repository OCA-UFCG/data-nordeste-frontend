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

  it("with tooltipRowBySeries, titles the tooltip with the group and names the series on the row", () => {
    const { container } = render(
      <ProtoColumnChart
        label="Taxa por cor ou raça"
        groups={GROUPS}
        series={SERIES}
        valueLabel="Taxa de analfabetismo"
        tooltipRowBySeries
        formatValue={format}
        formatTick={format}
        height={220}
      />,
    );

    fireEvent.pointerEnter(columns(container)[3], {
      clientX: 10,
      clientY: 10,
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("60 anos ou mais");
    expect(tooltip).toHaveTextContent("Parda");
    expect(tooltip).not.toHaveTextContent("Parda · 60 anos ou mais");
    expect(tooltip).not.toHaveTextContent("Taxa de analfabetismo");
  });

  it("has no legend with a single series", () => {
    render(
      <ProtoColumnChart
        label="Não alfabetizados"
        groups={[{ label: "2022", values: [6.1] }]}
        series={[SERIES[0]]}
        valueLabel="Pessoas"
        formatValue={(value) => `${value} Mi`}
        formatTick={format}
        showValues
        height={220}
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("6.1 Mi")).toBeInTheDocument();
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

  it("with tooltipRowBySeries, titles the tooltip with the category and names the series on the row", () => {
    render(
      <ProtoLineChart
        label="Crianças e PCDs"
        categories={["2022", "2023", "2024", "2025", "2026"]}
        series={PERFIL}
        valueLabel="Em situação de rua"
        tooltipRowBySeries
        formatValue={(value) => `${value} pessoas`}
        formatTick={String}
        height={220}
      />,
    );

    fireEvent.focus(
      screen.getByRole("img", { name: "Crianças · 2025: 500 pessoas" }),
    );

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("2025");
    expect(tooltip).toHaveTextContent("Crianças");
    expect(tooltip).not.toHaveTextContent("Crianças · 2025");
    expect(tooltip).not.toHaveTextContent("Em situação de rua");
  });

  it("hides a series from the legend", () => {
    renderLines();

    fireEvent.click(screen.getByRole("button", { name: "PCDs" }));

    expect(screen.getAllByRole("img")).toHaveLength(2);
  });
});

describe("ProtoDonutChart", () => {
  const renderDonut = (tooltipWidthClassName?: string) =>
    render(
      <ProtoDonutChart
        variant="list"
        tooltipWidthClassName={tooltipWidthClassName}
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

  it("keeps the default tooltip width unless the caller widens it", () => {
    const hoverPobreza = () =>
      fireEvent.pointerEnter(
        screen.getByRole("img", { name: "Pobreza: 49266 (87.56%)" }),
        { clientX: 10, clientY: 10 },
      );
    const { unmount } = renderDonut();

    hoverPobreza();
    expect(screen.getByRole("tooltip")).toHaveClass("max-w-[240px]");
    unmount();

    renderDonut("max-w-[290px]");
    hoverPobreza();
    expect(screen.getByRole("tooltip")).toHaveClass("max-w-[290px]");
    expect(screen.getByRole("tooltip")).not.toHaveClass("max-w-[240px]");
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

describe("ProtoHBarChart com valores negativos", () => {
  it("anchors the negative value at its end and draws the zero line", () => {
    const { container } = render(
      <ProtoHBarChart
        label="Saldo por estado"
        rows={[
          { label: "PE", value: 13428, color: "#F79339" },
          { label: "BA", value: -5825, color: "#A3400F" },
        ]}
        valueLabel="Saldo"
        formatValue={(value) => `${value} vagas`}
      />,
    );

    expect(screen.getByText("-5825 vagas")).toHaveAttribute(
      "text-anchor",
      "end",
    );
    expect(screen.getByText("13428 vagas")).toHaveAttribute(
      "text-anchor",
      "start",
    );
    expect(container.querySelector('line[stroke="#dcdbdc"]')).not.toBeNull();
  });

  it("draws no zero line when every value is positive", () => {
    const { container } = render(
      <ProtoHBarChart
        label="Saldo por estado"
        rows={[{ label: "PE", value: 13428, color: "#F79339" }]}
        valueLabel="Saldo"
        formatValue={(value) => String(value)}
      />,
    );

    expect(container.querySelector('line[stroke="#dcdbdc"]')).toBeNull();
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

describe("ProtoHBarChart wrapLabels narrow", () => {
  const LONG =
    "Área de Proteção Ambiental Dunas e Veredas do Baixo Médio São Francisco";
  const renderBars = () =>
    render(
      <ProtoHBarChart
        label="Área por UC"
        rows={[
          { label: LONG, value: 2, color: "#000" },
          { label: "Parque", value: 1, color: "#000" },
        ]}
        labelWidth={{ wide: 200, narrow: 120 }}
        valueLabel="Área"
        formatValue={String}
        wrapLabels="narrow"
      />,
    );

  it("no gráfico largo deixa o nome numa linha, com reticências", () => {
    renderBars();

    expect(document.querySelectorAll("svg tspan")).toHaveLength(0);
  });

  it("no estreito quebra o nome em duas linhas", () => {
    stubChartWidth(400);
    renderBars();

    expect(document.querySelectorAll("svg tspan").length).toBeGreaterThan(0);
  });
});

describe("ProtoDonutChart legenda em linha", () => {
  const renderDonut = () =>
    render(
      <ProtoDonutChart
        variant="center"
        legend="row"
        label="Plano de manejo"
        slices={[
          { key: "sim", label: "Sim", value: 140, color: "#97B42E" },
          { key: "nao", label: "Não", value: 473, color: "#F5791A" },
          { key: "si", label: "Sem informação", value: 125, color: "#7E797B" },
        ]}
        centerValue="738"
        centerCaption="unidades"
        valueLabel="Unidades"
        formatValue={String}
        formatShare={(share) => `${share.toFixed(2).replace(".", ",")}%`}
      />,
    );

  it("mostra nome, quantidade e fatia numa lista abaixo da rosca", () => {
    renderDonut();
    const items = screen.getAllByRole("listitem");

    expect(items.map((item) => item.textContent)).toEqual([
      "Sim140 (18,97%)",
      "Não473 (64,09%)",
      "Sem informação125 (16,94%)",
    ]);
  });

  it("empilha a legenda em coluna no card estreito e a põe em linha no largo", () => {
    renderDonut();
    const list = screen.getAllByRole("listitem")[0]
      .parentElement as HTMLElement;

    expect(list).toHaveClass("flex-col", "@[480px]:flex-row");
  });

  it("não escreve o percentual sobre os arcos", () => {
    renderDonut();

    expect(screen.queryByText("64%")).toBeNull();
    expect(screen.getByText("738")).toBeInTheDocument();
  });
});

describe("ProtoLineChart com pontos cheios e rótulo no último ponto", () => {
  const renderLine = () =>
    render(
      <ProtoLineChart
        label="Acumulado"
        categories={["1946", "2025"]}
        series={[
          { key: "a", label: "Área", color: "#596E1D", values: [10, 30] },
        ]}
        valueLabel="Área"
        formatValue={String}
        formatTick={String}
        timeAxis={{ positions: [1946, 2025], ticks: [1950] }}
        dotMarkers
        formatLastLabel={(value) => `${value} Mi`}
        height={240}
      />,
    );

  it("desenha pontos cheios na cor da série, sem anel", () => {
    renderLine();
    const dots = [...document.querySelectorAll('circle[fill="#596E1D"]')];

    expect(dots).toHaveLength(2);
    expect(dots[0].getAttribute("stroke")).toBeNull();
    expect(Number(dots[0].getAttribute("r"))).toBeLessThan(4.5);
  });

  it("escreve o valor do último ponto", () => {
    renderLine();

    expect(screen.getByText("30 Mi")).toBeInTheDocument();
  });
});

describe("ProtoHBarChart com o nome acima no celular", () => {
  const renderBars = () =>
    render(
      <ProtoHBarChart
        label="Área por UC"
        rows={[
          { label: "Parque Estadual de Mirador", value: 2, color: "#000" },
        ]}
        labelWidth={{ wide: 200, narrow: 120 }}
        valueLabel="Área"
        formatValue={String}
        labelsAboveNarrow
      />,
    );

  it("no estreito põe o nome à esquerda, em cima da barra", () => {
    stubChartWidth(330);
    renderBars();
    const name = screen.getByText("Parque Estadual de Mirador");
    const bar = document.querySelector("svg rect") as Element;

    expect(name.getAttribute("text-anchor")).toBe("start");
    expect(bar.getAttribute("x")).toBe("0");
  });

  it("no largo mantém o nome à esquerda da barra", () => {
    renderBars();

    expect(
      screen
        .getByText("Parque Estadual de Mirador")
        .getAttribute("text-anchor"),
    ).toBe("end");
  });
});
