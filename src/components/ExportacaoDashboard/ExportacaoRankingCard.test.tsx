import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ExportacaoRankingCard } from "@/components/ExportacaoDashboard/ExportacaoRankingCard";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";

const ROWS = Array.from({ length: 100 }, (_, index) => ({
  label: `Produto ${index + 1}`,
  value: 1000 - index,
  color: "#F99C07",
}));

const renderCard = (scroll: boolean) =>
  render(
    <ExportacaoRankingCard
      title="Produtos exportados"
      subtitle="Nordeste · agosto de 2026"
      info="Texto."
      rows={ROWS}
      valueLabel="Valor"
      formatValue={(value) => `$${value}`}
      scroll={scroll}
      state="ok"
      onRetry={vi.fn()}
    />,
  );

describe("ExportacaoRankingCard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
  });
  afterEach(() => vi.unstubAllGlobals());

  // Feedback da aba Produto (12/2026): os produtos vêm todos, numa lista com
  // rolagem; montar centenas de barras de uma vez pesaria, então ela cresce
  // conforme a rolagem (como o ranking do Esgotamento).
  it("com rolagem, monta só as primeiras linhas e cresce ao rolar", () => {
    renderCard(true);

    expect(
      screen.getByRole("group", { name: "Lista com rolagem" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Produto 40")).toBeInTheDocument();
    expect(screen.queryByText("Produto 41")).toBeNull();
  });

  it("sem rolagem, mostra todas as linhas que recebe", () => {
    renderCard(false);

    expect(
      screen.queryByRole("group", { name: "Lista com rolagem" }),
    ).toBeNull();
    expect(screen.getByText("Produto 100")).toBeInTheDocument();
  });
});
