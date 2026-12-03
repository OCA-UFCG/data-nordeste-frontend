import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import type { TerritorialSelection } from "@/features/panels/territorialOptions";

// O posicionamento do Radix Popover mede o gatilho; o jsdom não tem ResizeObserver.
class ResizeObserverStub {
  observe() {}

  unobserve() {}

  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver ??= ResizeObserverStub;
});

const DATA: TerritorialSelection = {
  filters: {
    ano: 2022,
    area: "nordeste",
    uf: ["PE"],
    mun: ["2611606"],
  },
  ufs: [
    { sigla: "PB", nome: "Paraíba" },
    { sigla: "PE", nome: "Pernambuco" },
  ],
  municipios: [
    { cdMun: "2507507", nome: "João Pessoa" },
    { cdMun: "2611606", nome: "Recife" },
  ],
};

const renderBar = (onChange = vi.fn(), years = [2022, 2021]) => {
  render(
    <ProtoTerritorialFilters
      data={DATA}
      years={years}
      onChange={onChange}
      onClear={vi.fn()}
      isDefault={false}
      top={0}
      stuck={false}
      barRef={createRef<HTMLDivElement>()}
    />,
  );

  return onChange;
};

const pick = (field: RegExp, option: string) => {
  fireEvent.click(screen.getByRole("button", { name: field }));
  fireEvent.click(screen.getByRole("button", { name: option }));
  act(() => vi.advanceTimersByTime(500));
};

describe("ProtoTerritorialFilters single choice", () => {
  afterEach(() => vi.useRealTimers());

  it("replaces the chosen state and clears the municipality", () => {
    vi.useFakeTimers();
    const onChange = renderBar();

    pick(/^Estado/, "Paraíba");

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ano: 2022,
      area: "nordeste",
      uf: ["PB"],
    });
  });

  it("replaces the chosen municipality and keeps the state", () => {
    vi.useFakeTimers();
    const onChange = renderBar();

    pick(/^Município/, "João Pessoa");

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...DATA.filters,
      mun: ["2507507"],
    });
  });

  it("picks the area with the same searchable combobox as the state", () => {
    vi.useFakeTimers();
    const onChange = renderBar();

    pick(/^Área de interesse/, "Semiárido");

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...DATA.filters,
      area: "semiarido",
    });
  });

  it("never leaves the area empty", () => {
    vi.useFakeTimers();
    const onChange = renderBar();

    pick(/^Área de interesse/, "Nordeste");

    expect(onChange).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Limpar seleção" }),
    ).not.toBeInTheDocument();
  });
});

describe("ProtoTerritorialFilters years", () => {
  // Painel de um ano só (alfabetização quilombola, Censo 2022): o Figma não
  // tem o campo Ano, e não haveria o que escolher.
  it("hides the year field when the panel has a single year", () => {
    renderBar(vi.fn(), [2022]);

    expect(screen.queryByRole("button", { name: /^Ano/ })).toBeNull();
    expect(
      screen.getAllByRole("button", { name: /^Estado/ }).length,
    ).toBeGreaterThan(0);
  });

  it("shows the year field when there is a year to choose", () => {
    renderBar();

    expect(
      screen.getAllByRole("button", { name: /^Ano/ }).length,
    ).toBeGreaterThan(0);
  });
});

const EXTENDED = {
  ...DATA,
  filters: { ...DATA.filters, ano: 0, esfera: "Federal" },
};

const renderExtended = (onChange = vi.fn(), data = EXTENDED) => {
  render(
    <ProtoTerritorialFilters
      data={data}
      years={[]}
      summaryTitle="Nordeste · todos os anos"
      extraFields={{
        year: () => <span data-testid="ano-proprio">Ano do painel</span>,
        trailing: () => <span data-testid="campo-extra">Esfera</span>,
      }}
      onChange={onChange}
      onClear={vi.fn()}
      isDefault={false}
      top={0}
      stuck={false}
      barRef={createRef<HTMLDivElement>()}
    />,
  );

  return onChange;
};

describe("ProtoTerritorialFilters extensions", () => {
  afterEach(() => vi.useRealTimers());

  it("sem year nem trailing a barra fica como antes", () => {
    renderBar();
    fireEvent.click(screen.getAllByRole("button", { name: /^Ano/ })[0]);

    expect(screen.queryByRole("button", { name: "Todos" })).toBeNull();
    expect(screen.queryByTestId("ano-proprio")).toBeNull();
    expect(screen.queryByTestId("campo-extra")).toBeNull();
  });

  it("year troca o Ano padrão pelo campo do painel, no primeiro lugar", () => {
    renderExtended();
    const [ano] = screen.getAllByTestId("ano-proprio");
    const [estado] = screen.getAllByRole("button", { name: /^Estado/ });

    expect(screen.queryByRole("button", { name: /^Ano/ })).toBeNull();
    expect(
      ano.compareDocumentPosition(estado) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("trailing aparece depois do Município", () => {
    renderExtended();
    const [extra] = screen.getAllByTestId("campo-extra");
    const [municipio] = screen.getAllByRole("button", { name: /^Município/ });

    expect(
      municipio.compareDocumentPosition(extra) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("trocar o Estado mantém campos extras do filtro", () => {
    vi.useFakeTimers();
    const onChange = renderExtended();

    pick(/^Estado/, "Paraíba");

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ano: 0,
      area: "nordeste",
      esfera: "Federal",
      uf: ["PB"],
    });
  });

  it("usa o summaryTitle no resumo do celular", () => {
    renderExtended();

    expect(
      screen.getAllByText("Nordeste · todos os anos").length,
    ).toBeGreaterThan(0);
  });
});
