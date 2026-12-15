import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FneColumnsCard } from "@/components/FneDashboard/FneChartCards";
import { DEFAULT_FNE_FILTERS } from "@/features/panels/fne/fneFilters";
import { emptyFnePanel } from "@/features/panels/fne/fnePanel";

const elementWidth = vi.hoisted(() => ({ width: 0 }));

vi.mock("@/components/ProtoPanel/useElementWidth", () => ({
  useElementWidth: () => ({ ref: () => undefined, width: elementWidth.width }),
}));

vi.mock("@/components/ProtoPanel/ProtoColumnChart", () => ({
  ProtoColumnChart: () => <div data-testid="colunas" />,
}));

vi.mock("@/components/ProtoPanel/ProtoHBarChart", () => ({
  ProtoHBarChart: () => <div data-testid="barras" />,
}));

// O jsdom não tem matchMedia; o menu do card pergunta se a tela é de celular.
const DESKTOP_MEDIA = (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
});

const PANEL = {
  ...emptyFnePanel(DEFAULT_FNE_FILTERS),
  setores: [{ label: "Agricultura", quantidade: 300, valor: 20000000 }],
  estados: [{ label: "Bahia", quantidade: 300, valor: 20000000 }],
};

const renderCard = (chart: "setores" | "estados", width: number) => {
  elementWidth.width = width;
  render(
    <FneColumnsCard
      chart={chart}
      data={PANEL}
      visao="quantidade"
      state="ok"
      onRetry={() => undefined}
    />,
  );
};

describe("FneColumnsCard", () => {
  beforeEach(() => {
    elementWidth.width = 0;
    vi.stubGlobal("matchMedia", DESKTOP_MEDIA);
  });

  // Revisão dos painéis (14/12/2026): na meia largura do desktop os nomes dos
  // setores se sobrepunham; abaixo de 900 px viram barras deitadas.
  it("desenha os setores em barras deitadas abaixo de 900 px", () => {
    renderCard("setores", 580);

    expect(screen.getByTestId("barras")).toBeTruthy();
    expect(screen.queryByTestId("colunas")).toBeNull();
  });

  it("desenha os setores em colunas a partir de 900 px", () => {
    renderCard("setores", 900);

    expect(screen.getByTestId("colunas")).toBeTruthy();
  });

  it("mantém os estados em colunas na meia largura", () => {
    renderCard("estados", 580);

    expect(screen.getByTestId("colunas")).toBeTruthy();
  });
});
