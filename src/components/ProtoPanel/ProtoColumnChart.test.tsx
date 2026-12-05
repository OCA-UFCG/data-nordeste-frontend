import { fireEvent, render, screen } from "@testing-library/react";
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

describe("ProtoColumnChart negative values", () => {
  it("writes the value of a negative column below it", () => {
    stubChartWidth(640);

    const { container } = render(
      <ProtoColumnChart
        label="Saldo"
        groups={[
          { label: "Nov", values: [300] },
          { label: "Dez", values: [-100], color: "#A3400F" },
        ]}
        series={[{ key: "saldo", label: "Saldo", color: "#F5791A" }]}
        valueLabel="Saldo"
        formatValue={(value) => `${value} vagas`}
        formatTick={(value) => String(value)}
        showValues
        height={220}
      />,
    );
    const rect = container.querySelector('rect[fill="#A3400F"]');
    const label = screen.getByText("-100 vagas");

    expect(Number(label.getAttribute("y"))).toBeGreaterThan(
      Number(rect?.getAttribute("y")) + Number(rect?.getAttribute("height")),
    );
  });

  // Revisão final: com o mínimo caindo num tick do eixo, o rótulo "-2" ficava
  // 4 px acima do nome do mês.
  it("keeps the negative value clear of the category label", () => {
    stubChartWidth(600);

    render(
      <ProtoColumnChart
        label="Saldo"
        groups={["Jan", "Fev", "Mar", "Abr"].map((label, index) => ({
          label,
          values: [[3, -2, 5, 1][index]],
        }))}
        series={[{ key: "saldo", label: "Saldo", color: "#F5791A" }]}
        valueLabel="Saldo"
        formatValue={(value) => `${value} vagas`}
        formatTick={(value) => `${value} t`}
        showValues
        height={240}
      />,
    );
    const value = Number(screen.getByText("-2 vagas").getAttribute("y"));
    const month = Number(screen.getByText("Fev").getAttribute("y"));

    expect(month - value).toBeGreaterThanOrEqual(12);
  });
});

describe("ProtoColumnChart group selection", () => {
  // Os outros painéis não passam `onSelectGroup`: as colunas seguem sem ser
  // botões, como antes do detalhamento do setor no CAGED.
  it("keeps columns as plain marks without onSelectGroup", () => {
    stubChartWidth(640);

    renderEvolucao();

    expect(screen.queryAllByRole("button")).toEqual([]);
  });

  it("turns each column into a button that selects its group", () => {
    stubChartWidth(640);
    const onSelectGroup = vi.fn();

    render(
      <ProtoColumnChart
        label="Setores"
        groups={[
          { label: "Serviços", values: [24931] },
          { label: "Indústria", values: [12540] },
        ]}
        series={[{ key: "saldo", label: "Saldo", color: "#F79339" }]}
        valueLabel="Saldo"
        formatValue={String}
        formatTick={String}
        height={220}
        onSelectGroup={onSelectGroup}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Indústria" }));

    expect(onSelectGroup).toHaveBeenCalledWith(1);
  });
});
