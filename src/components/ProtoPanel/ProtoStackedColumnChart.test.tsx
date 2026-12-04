import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoStackedColumnChart } from "@/components/ProtoPanel/ProtoStackedColumnChart";

afterEach(() => {
  vi.unstubAllGlobals();
});

const SERIES = [
  { key: "exp", label: "Exportação", color: "#BE4610" },
  { key: "imp", label: "Importação", color: "#F5791A", ink: "#1B1A1C" },
];

const format = (value: number) => value.toFixed(2).replace(".", ",");

describe("ProtoStackedColumnChart", () => {
  it("writes a negative single value below its column", () => {
    stubChartWidth(640);

    render(
      <ProtoStackedColumnChart
        label="Saldo"
        groups={[{ label: "Jan", values: [-0.6] }]}
        series={[{ key: "saldo", label: "Saldo", color: "#F79339" }]}
        formatValue={format}
        formatTick={String}
        formatLabel={format}
        height={240}
      />,
    );

    const label = screen.getByText("-0,60");
    const rect = document.querySelector("rect");

    expect(Number(label.getAttribute("y"))).toBeGreaterThan(
      Number(rect?.getAttribute("y")),
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows the legend and every series of the column in the tooltip", () => {
    stubChartWidth(640);

    render(
      <ProtoStackedColumnChart
        label="Corrente"
        groups={[{ label: "Ago", title: "agosto de 2026", values: [3, 2] }]}
        series={SERIES}
        formatValue={format}
        formatTick={String}
        height={240}
      />,
    );
    fireEvent.pointerEnter(document.querySelectorAll("rect")[0]);

    expect(screen.getByRole("button", { name: "Exportação" })).toBeVisible();
    expect(screen.getByText("agosto de 2026")).toBeInTheDocument();
    expect(screen.getByText("3,00")).toBeInTheDocument();
    expect(screen.getByText("2,00")).toBeInTheDocument();
  });

  it("hides a series from the drawing when its legend entry is pressed", () => {
    stubChartWidth(640);

    render(
      <ProtoStackedColumnChart
        label="Corrente"
        groups={[{ label: "Ago", values: [3, 2] }]}
        series={SERIES}
        formatValue={format}
        formatTick={String}
        height={240}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Importação" }));

    expect(document.querySelectorAll("rect")).toHaveLength(1);
  });
});
