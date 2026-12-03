import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import {
  InovaFunnelCard,
  type InovaFunnelCardProps,
} from "@/components/InovaCulturaDashboard/InovaFunnelCard";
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
});
