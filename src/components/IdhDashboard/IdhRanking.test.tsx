import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { IdhRankingBars } from "@/components/IdhDashboard/IdhRanking";
import type { IdhRankedState } from "@/features/panels/idh/idhClasses";

const STATES: IdhRankedState[] = [
  { code: "CE", label: "Ceará", value: 0.734, color: "#00bd47" },
  { code: "AL", label: "Alagoas", value: 0.684, color: "#ffd65a" },
];

const renderRanking = (onSelect = vi.fn()) => {
  render(<IdhRankingBars states={STATES} onSelect={onSelect} />);

  return onSelect;
};

const row = (name: RegExp) => screen.getByRole("button", { name });

describe("IdhRankingBars tooltip", () => {
  // Pedido de 03/12/2026: no ranking, clicar no estado mostra o balão (antes
  // só havia o `title` nativo, que não abre no clique nem no celular).
  it("opens the tooltip and still filters when a state is clicked", () => {
    const onSelect = renderRanking();

    fireEvent.click(row(/Ceará/), { detail: 1, clientX: 40, clientY: 20 });

    expect(onSelect).toHaveBeenCalledWith("CE");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Ceará");
    expect(screen.getByRole("tooltip")).toHaveTextContent("IDH0,734");
  });

  it("closes the clicked tooltip on a tap outside the ranking", () => {
    renderRanking();

    fireEvent.click(row(/Alagoas/), { detail: 1 });
    fireEvent.pointerDown(document.body);

    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("follows the mouse on hover and hides when it leaves", () => {
    renderRanking();

    fireEvent.pointerEnter(row(/Alagoas/), { pointerType: "mouse" });
    expect(screen.getByRole("tooltip")).toHaveTextContent("Alagoas");

    fireEvent.pointerLeave(row(/Alagoas/), { pointerType: "mouse" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  // O `pointerleave` do dedo chega logo depois do toque; ele não pode fechar
  // o balão que o clique acabou de abrir.
  it("keeps the tooltip after a touch pointer leaves", () => {
    renderRanking();

    fireEvent.click(row(/Ceará/), { detail: 1 });
    fireEvent.pointerLeave(row(/Ceará/), { pointerType: "touch" });

    expect(screen.getByRole("tooltip")).toHaveTextContent("Ceará");
  });
});
