import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import {
  ProtoViewBar,
  type ProtoVisao,
} from "@/components/ProtoPanel/ProtoViewBar";

// A barra observa a largura da lista e consulta `matchMedia`; o jsdom não
// tem nenhum dos dois.
beforeEach(() => stubPanelBrowserApis());
afterEach(() => vi.unstubAllGlobals());

type Visao = "geral" | "unidade" | "mapa";

const VISOES: readonly ProtoVisao<Visao>[] = [
  { key: "geral", label: "Visão geral" },
  { key: "unidade", label: "Visão por unidade", disabled: true },
  { key: "mapa", label: "Mapa" },
];

const renderBar = (onSelect = vi.fn()) => {
  render(
    <ProtoViewBar
      tone="aridez"
      visoes={VISOES}
      idPrefix="tab"
      panelId="panel"
      active="geral"
      onSelect={onSelect}
    />,
  );

  return onSelect;
};

describe("ProtoViewBar com aba desabilitada", () => {
  it("marca a aba como desabilitada e fora da ordem do Tab", () => {
    renderBar();
    const tab = screen.getByRole("tab", { name: "Visão por unidade" });

    expect(tab).toHaveAttribute("aria-disabled", "true");
    expect(tab).toHaveAttribute("tabindex", "-1");
  });

  it("não seleciona a aba desabilitada no clique", () => {
    const onSelect = renderBar();

    fireEvent.click(screen.getByRole("tab", { name: "Visão por unidade" }));

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("as setas pulam a aba desabilitada", () => {
    const onSelect = renderBar();

    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" });

    expect(onSelect).toHaveBeenCalledExactlyOnceWith("mapa");
  });

  it("as abas sem disabled continuam selecionáveis", () => {
    const onSelect = renderBar();

    fireEvent.click(screen.getByRole("tab", { name: "Mapa" }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith("mapa");
    expect(screen.getByRole("tab", { name: "Mapa" })).not.toHaveAttribute(
      "aria-disabled",
    );
  });
});
