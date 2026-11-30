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
