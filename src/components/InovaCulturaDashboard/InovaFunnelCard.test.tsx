import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import {
  InovaFunnelCard,
  type InovaFunnelCardProps,
} from "@/components/InovaCulturaDashboard/InovaFunnelCard";
import {
  ProtoCardMenuContext,
  type ProtoCardMenuContextValue,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import type {
  InovaDetalheItem,
  InovaEtapa,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";

const ETAPAS: InovaEtapa[] = [
  { key: "inscritos", valor: 260, pctInscritos: 100 },
  { key: "habilitados", valor: 74, pctInscritos: 28.4615 },
  { key: "selecionados", valor: 11, pctInscritos: 4.2308 },
];

const DETALHE: InovaDetalheItem[] = [
  {
    nome: "Tecnologias e mídias interativas",
    inscritos: 53,
    habilitados: 18,
    selecionados: 5,
  },
  {
    nome: "Audiovisual e sua indústria",
    inscritos: 33,
    habilitados: 13,
    selecionados: 2,
  },
];

// O menu ⋯ precisa do contexto do card (compartilhar, baixar); o valor é fixo.
const MENU: ProtoCardMenuContextValue = {
  share: { path: "/demo/inova-cultura", chips: [] },
  catalogHref: null,
  imageSource: "",
};

const baseProps: InovaFunnelCardProps = {
  titulo: "Funil de seleção",
  subtitulo: "Nordeste · 2026",
  info: "Quantos projetos avançaram em cada etapa.",
  etapas: ETAPAS,
  detalheBotao: "Detalhar cada categoria",
  detalheTitulo: "Seleção por categoria",
  detalheSubtitulo: "Área da Sudene",
  detalhe: DETALHE,
  state: "ok",
  onRetry: () => {},
};

describe("InovaFunnelCard", () => {
  beforeEach(stubPanelBrowserApis);

  it("mostra os números das etapas e as porcentagens sobre os inscritos", () => {
    render(<InovaFunnelCard {...baseProps} />);

    expect(screen.getAllByText("260").length).toBeGreaterThan(0);
    expect(screen.getAllByText("28,46% dos inscritos").length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("4,23% dos inscritos").length).toBeGreaterThan(
      0,
    );
  });

  it("mostra a etapa e a quantidade ao passar o mouse e no foco da barra", async () => {
    const user = userEvent.setup();
    render(<InovaFunnelCard {...baseProps} />);
    const barra = screen.getByRole("img", {
      name: "Etapa: Inscritos. Quantidade: 260.",
    });

    await user.hover(barra);
    expect(screen.getByText("Etapa: Inscritos")).toBeInTheDocument();
    expect(screen.getByText("Quantidade: 260")).toBeInTheDocument();

    await user.unhover(barra);
    expect(screen.queryByText("Etapa: Inscritos")).not.toBeInTheDocument();

    fireEvent.focus(barra);
    expect(barra).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("Quantidade: 260")).toBeInTheDocument();
  });

  it("descreve o funil para leitor de tela", () => {
    render(<InovaFunnelCard {...baseProps} />);

    expect(
      screen.getByRole("img", {
        name: "Funil: 260 inscritos, 74 habilitados e 11 selecionados",
      }),
    ).toBeInTheDocument();
  });

  it("monta a lista do celular com uma linha por etapa", () => {
    const { container } = render(<InovaFunnelCard {...baseProps} />);
    const itens = container.querySelectorAll("ol > li");

    expect(itens).toHaveLength(3);
    expect(
      within(itens[2] as HTMLElement).getByText("4,23% dos inscritos"),
    ).toBeInTheDocument();
  });

  it("abre o detalhe com os nomes dos itens", async () => {
    const user = userEvent.setup();
    render(<InovaFunnelCard {...baseProps} />);

    await user.click(
      screen.getByRole("button", { name: /Detalhar cada categoria/ }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText("Tecnologias e mídias interativas"),
    ).toBeInTheDocument();
  });

  it("tira o rótulo de uma etapa zerada da barra, em tinta escura", () => {
    render(
      <InovaFunnelCard
        {...baseProps}
        etapas={[
          { key: "inscritos", valor: 260, pctInscritos: 100 },
          { key: "habilitados", valor: 0, pctInscritos: 0 },
          { key: "selecionados", valor: 0, pctInscritos: 0 },
        ]}
      />,
    );

    const rotulo = screen.getByText(
      (_, element) =>
        element?.tagName === "P" && element.textContent === "0 habilitados",
    );

    expect(rotulo).toHaveClass("text-[#1B1A1C]");
  });

  it("oferece o download da imagem no menu do card", () => {
    render(
      <ProtoCardMenuContext.Provider value={MENU}>
        <InovaFunnelCard {...baseProps} />
      </ProtoCardMenuContext.Provider>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Mais opções: Funil de seleção" }),
    );

    expect(
      screen.getByRole("button", { name: "Baixar imagem" }),
    ).toBeInTheDocument();
  });
});
