import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ConservacaoEmPreparacao,
  ConservacaoVisaoPanel,
  ConservacaoVisaoTabs,
} from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import { CONSERVACAO_VISAO_EM_PREPARACAO } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";

const push = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/unidades-de-conservacao",
  useRouter: () => ({ push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams("uc=123"),
}));

describe("ConservacaoVisaoTabs", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    push.mockClear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("mostra as duas abas do Figma, com a Visão geral aberta", () => {
    render(<ConservacaoVisaoTabs active="geral" />);

    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByRole("tab", { name: "Visão por Unidade de Conservação" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("não navega pela aba desabilitada", () => {
    render(<ConservacaoVisaoTabs active="geral" />);

    fireEvent.click(
      screen.getByRole("tab", { name: "Visão por Unidade de Conservação" }),
    );

    expect(push).not.toHaveBeenCalled();
  });

  it("a Visão geral leva à URL sem `visao`, mantendo os outros parâmetros", () => {
    render(<ConservacaoVisaoTabs active="geral" />);

    fireEvent.click(screen.getByRole("tab", { name: "Visão geral" }));

    expect(push).toHaveBeenCalledWith("/demo/unidades-de-conservacao?uc=123", {
      scroll: false,
    });
  });

  // Regressão (02/12/2026): o HubTemplate centraliza os filhos
  // (`items-center`); a barra precisa da largura toda para as abas ficarem
  // à esquerda, alinhadas com o conteúdo.
  it("a faixa das abas ocupa a largura toda", () => {
    render(<ConservacaoVisaoTabs active="geral" />);

    expect(screen.getByRole("tablist").closest(".w-full")).not.toBeNull();
  });
});

describe("ConservacaoVisaoPanel", () => {
  // A Visão geral começa pela barra de filtros fixa, que ocupa a largura
  // toda: o painel da aba não pode aplicar as margens do conteúdo.
  it("não aplica margem nem espaçamento ao conteúdo da aba", () => {
    render(<ConservacaoVisaoPanel>conteúdo</ConservacaoVisaoPanel>);

    const classes = screen.getByRole("tabpanel").className.split(" ");

    expect(classes.filter((name) => /^(px|pt)-/.test(name))).toEqual([]);
  });
});

describe("ConservacaoEmPreparacao", () => {
  it("diz que a visão está em preparação, no painel da aba", () => {
    render(<ConservacaoEmPreparacao />);

    expect(screen.getByRole("tabpanel")).toHaveTextContent(
      CONSERVACAO_VISAO_EM_PREPARACAO,
    );
  });
});
