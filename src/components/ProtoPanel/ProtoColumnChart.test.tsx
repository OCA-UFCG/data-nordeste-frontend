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
