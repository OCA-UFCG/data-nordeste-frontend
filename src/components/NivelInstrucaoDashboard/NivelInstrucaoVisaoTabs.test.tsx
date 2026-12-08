import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NivelInstrucaoVisaoTabs } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoVisaoTabs";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";

const push = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/nivel-de-instrucao",
  useRouter: () => ({ push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams("ano=2010&uf=BA"),
}));

describe("NivelInstrucaoVisaoTabs", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    push.mockClear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("mostra as cinco abas do Figma, todas habilitadas", () => {
    render(<NivelInstrucaoVisaoTabs active="geral" />);

    expect(screen.getByRole("tab", { name: "Geral" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    [
      "Sem Instrução",
      "Ensino Fundamental",
      "Ensino Médio",
      "Ensino Superior",
    ].forEach((name) => {
      expect(screen.getByRole("tab", { name })).not.toHaveAttribute(
        "aria-disabled",
        "true",
      );
    });
  });

  it("o Ensino Superior leva a `visao=superior`, mantendo os filtros", () => {
    render(<NivelInstrucaoVisaoTabs active="geral" />);

    fireEvent.click(screen.getByRole("tab", { name: "Ensino Superior" }));

    expect(push).toHaveBeenCalledWith(
      "/demo/nivel-de-instrucao?ano=2010&uf=BA&visao=superior",
      { scroll: false },
    );
  });

  it("o Ensino Médio leva a `visao=medio`, mantendo os filtros", () => {
    render(<NivelInstrucaoVisaoTabs active="geral" />);

    fireEvent.click(screen.getByRole("tab", { name: "Ensino Médio" }));

    expect(push).toHaveBeenCalledWith(
      "/demo/nivel-de-instrucao?ano=2010&uf=BA&visao=medio",
      { scroll: false },
    );
  });
});
