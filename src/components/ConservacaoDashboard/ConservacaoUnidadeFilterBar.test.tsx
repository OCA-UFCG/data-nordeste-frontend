import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import { ConservacaoUnidadeFilterBar } from "@/components/ConservacaoDashboard/ConservacaoUnidadeFilterBar";
import { ucTestPanel } from "@/components/ConservacaoDashboard/conservacaoUnidadeTestFixtures";

const renderBar = (uc = "261928") => {
  const onChange = vi.fn();
  const onClear = vi.fn();

  render(
    <ConservacaoUnidadeFilterBar
      data={ucTestPanel()}
      selection={{ uc }}
      disabled={false}
      onChange={onChange}
      onClear={onClear}
      top={80}
      stuck={false}
      barRef={createRef<HTMLDivElement>()}
    />,
  );

  return { onChange, onClear };
};

// O gatilho do combobox é um botão nomeado pelo rótulo e pela escolha; a
// folha do celular só monta aberta, então há um só.
const trigger = () =>
  screen.getByRole("button", { name: /^Unidade de Conservação / });

describe("ConservacaoUnidadeFilterBar", () => {
  beforeEach(stubPanelBrowserApis);
  afterEach(() => vi.useRealTimers());

  it("shows the selected unit in the combobox", () => {
    renderBar();

    expect(trigger()).toHaveTextContent(
      "Área de Proteção Ambiental Aldeia-Beberibe",
    );
  });

  it("asks for the picked unit", () => {
    vi.useFakeTimers();
    const { onChange } = renderBar();

    fireEvent.click(trigger());
    fireEvent.click(
      screen.getByRole("button", { name: "Arie Mangue de Santa Teresa" }),
    );

    // Cliques seguidos no combobox viram uma navegação só (debounce).
    act(() => vi.advanceTimersByTime(500));

    expect(onChange).toHaveBeenCalledWith({ uc: "5" });
  });

  it("disables Limpar filtros on the default unit", () => {
    renderBar();

    expect(
      screen.getByRole("button", { name: /Limpar filtros/ }),
    ).toBeDisabled();
  });

  it("clears back to the default unit from another one", () => {
    const { onClear } = renderBar("5");

    fireEvent.click(screen.getByRole("button", { name: /Limpar filtros/ }));

    expect(onClear).toHaveBeenCalled();
  });
});
