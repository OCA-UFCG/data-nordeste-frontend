import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubChartWidth } from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { formatNumber } from "@/features/panels/format";

afterEach(() => {
  vi.unstubAllGlobals();
});

// Sexo × nível do Nível de Instrução (Nordeste 2022, gamma), reduzido a dois
// níveis por sexo.
const GROUPED_ROWS = [
  {
    group: "Homens",
    label: "Fundamental incompleto",
    value: 7_896_667,
    color: "#943D0C",
  },
  {
    group: "Homens",
    label: "Superior completo",
    value: 1_652_930,
    color: "#5CC8E8",
  },
  {
    group: "Mulheres",
    label: "Fundamental incompleto",
    value: 7_513_499,
    color: "#943D0C",
  },
  {
    group: "Mulheres",
    label: "Superior completo",
    value: 2_841_817,
    color: "#5CC8E8",
  },
];

const renderGrouped = (labelsAboveNarrow = false) =>
  render(
    <ProtoHBarChart
      label="Adultos por sexo e nível de instrução"
      rows={GROUPED_ROWS}
      valueLabel="Adultos"
      formatValue={formatNumber}
      labelWidth={{ wide: 70, narrow: 64 }}
      labelsAboveNarrow={labelsAboveNarrow}
    />,
  );

describe("ProtoHBarChart com grupos", () => {
  beforeEach(() => stubChartWidth(640));

  it("escreve o nome de cada grupo uma vez, sem o nome das linhas", () => {
    const { container } = renderGrouped();

    expect(container.querySelectorAll("svg rect")).toHaveLength(4);
    expect(screen.getAllByText("Homens")).toHaveLength(1);
    expect(screen.getAllByText("Mulheres")).toHaveLength(1);
    expect(screen.queryByText("Superior completo")).toBeNull();
    expect(screen.getByText("2.841.817")).toBeInTheDocument();
  });

  it("põe o grupo antes da linha no tooltip", () => {
    const { container } = renderGrouped();

    fireEvent.pointerEnter(container.querySelectorAll("svg g")[3], {
      clientX: 10,
      clientY: 10,
    });

    expect(
      screen.getByText("Mulheres · Superior completo"),
    ).toBeInTheDocument();
  });

  it("dá a cada linha de grupo o nome do grupo e da linha, para o leitor de tela", () => {
    renderGrouped();

    expect(
      screen.getByRole("group", { name: "Homens · Superior completo" }),
    ).toHaveTextContent("1.652.930");
    expect(
      screen.getAllByRole("group", { name: /^(Homens|Mulheres) · / }),
    ).toHaveLength(4);
  });

  it("não muda as linhas sem grupo", () => {
    const { container } = render(
      <ProtoHBarChart
        label="Taxa por porte"
        rows={[{ label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" }]}
        valueLabel="Taxa"
        formatValue={formatNumber}
      />,
    );
    const row = container.querySelector("svg > g");

    expect(row?.getAttribute("role")).toBeNull();
    expect(row?.getAttribute("aria-label")).toBeNull();
  });

  it("no celular com o nome acima, escreve o grupo em cima da primeira barra", () => {
    stubChartWidth(360);
    renderGrouped(true);

    expect(screen.getAllByText("Homens")).toHaveLength(1);
    expect(screen.getAllByText("Mulheres")).toHaveLength(1);
    expect(screen.queryByText("Fundamental incompleto")).toBeNull();
  });
});
