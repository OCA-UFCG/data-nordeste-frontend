import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  stubPanelBrowserApis,
  stubPhoneMedia,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

const FOOTNOTE = "Texto gerado conforme os filtros: Nordeste · 2021.";

const analysis = (text: string): PanelAnalysis => ({
  blocks: [{ title: "Classificação do índice de aridez:", text }],
  footnote: FOOTNOTE,
});

const toggle = () => screen.getByRole("button", { name: /Veja análise/ });

describe("ProtoVejaMais", () => {
  beforeEach(stubPanelBrowserApis);

  it("abre e fecha o texto pelo botão flutuante", () => {
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);

    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(FOOTNOTE)).toBeNull();
    fireEvent.click(toggle());

    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(
      screen.getByRole("dialog", { name: "Veja análise" }).textContent,
    ).toContain(FOOTNOTE);

    fireEvent.click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(FOOTNOTE)).toBeNull();
  });

  it("fecha pelo ✕", () => {
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);
    fireEvent.click(toggle());

    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(toggle().getAttribute("aria-expanded")).toBe("false");
  });

  it("fecha pelo Esc e devolve o foco ao botão", () => {
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);
    fireEvent.click(toggle());

    fireEvent.keyDown(document, { key: "Escape" });

    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle());
  });

  it("no celular abre a folha inferior", () => {
    stubPhoneMedia();
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);

    fireEvent.click(toggle());

    const sheet = screen.getByRole("dialog", { name: "Veja análise" });

    // `data-state` é do diálogo do Radix (a folha); o cartão não o tem.
    expect(sheet.getAttribute("data-state")).toBe("open");
    expect(sheet.textContent).toContain(FOOTNOTE);
  });

  it("no celular devolve o foco ao botão ao fechar a folha pelo Esc", async () => {
    stubPhoneMedia();
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);
    toggle().focus();
    fireEvent.click(toggle());

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    await waitFor(() => expect(document.activeElement).toBe(toggle()));
  });

  it("ao abrir o cartão rola até a barra de filtros grudar", () => {
    const bar = document.createElement("div");

    bar.setAttribute("data-proto-filter-bar", "");
    bar.style.top = "84px";
    bar.getBoundingClientRect = () => ({ top: 452 }) as DOMRect;
    document.body.append(bar);
    const scrollBy = vi.fn();

    vi.stubGlobal("scrollBy", scrollBy);
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);

    fireEvent.click(toggle());

    expect(scrollBy).toHaveBeenCalledWith({ top: 368, behavior: "smooth" });
    bar.remove();
  });

  it("marca o texto ao abrir a página e limpa ao abrir o cartão", () => {
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);

    expect(screen.getByTitle("Texto atualizado")).toBeTruthy();
    fireEvent.click(toggle());
    fireEvent.click(toggle());

    expect(screen.queryByTitle("Texto atualizado")).toBeNull();
  });

  it("marca o texto que chega depois de carregar no cliente", () => {
    const { rerender } = render(
      <ProtoVejaMais analysis={null} state="loading" />,
    );

    expect(screen.queryByTitle("Texto atualizado")).toBeNull();
    rerender(<ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />);

    expect(screen.getByTitle("Texto atualizado")).toBeTruthy();
  });

  it("não marca quando não há texto para os filtros", () => {
    render(<ProtoVejaMais analysis={null} state="ok" />);

    expect(screen.queryByTitle("Texto atualizado")).toBeNull();
  });

  it("marca o texto que mudou com o cartão fechado e limpa ao abrir", () => {
    const { rerender } = render(
      <ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />,
    );

    fireEvent.click(toggle());
    fireEvent.click(toggle());
    expect(screen.queryByTitle("Texto atualizado")).toBeNull();
    rerender(<ProtoVejaMais analysis={analysis("Úmido.")} state="ok" />);
    expect(screen.getByTitle("Texto atualizado")).toBeTruthy();

    fireEvent.click(toggle());
    expect(screen.queryByTitle("Texto atualizado")).toBeNull();
  });

  it("não marca ao fechar o texto que mudou com o cartão aberto", () => {
    const { rerender } = render(
      <ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />,
    );

    fireEvent.click(toggle());
    rerender(<ProtoVejaMais analysis={analysis("Úmido.")} state="ok" />);
    fireEvent.click(toggle());

    expect(screen.queryByTitle("Texto atualizado")).toBeNull();
  });

  it("avisa quando não há texto para os filtros", () => {
    render(<ProtoVejaMais analysis={null} state="ok" />);
    fireEvent.click(toggle());

    expect(
      screen.getByText(
        "Não há texto disponível para a combinação de filtros selecionada.",
      ),
    ).toBeTruthy();
  });

  it("mostra o erro no lugar do texto", () => {
    render(<ProtoVejaMais analysis={analysis("Semiárido.")} state="error" />);
    fireEvent.click(toggle());

    expect(screen.getByText("Não foi possível carregar o texto.")).toBeTruthy();
  });

  it("lista os itens de um bloco sem parágrafo", () => {
    render(
      <ProtoVejaMais
        analysis={{
          blocks: [
            {
              title: "Quantidade de municípios por porte",
              items: ["A.", "B."],
            },
          ],
          footnote: "Rodapé.",
        }}
        state="ok"
      />,
    );
    fireEvent.click(toggle());

    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["A.", "B."]);
  });

  it("mostra a mensagem do painel quando ainda não há análise", () => {
    render(
      <ProtoVejaMais
        analysis={null}
        state="ok"
        emptyText="A análise deste painel ainda está em preparação."
      />,
    );
    fireEvent.click(toggle());

    expect(
      screen.getByText("A análise deste painel ainda está em preparação."),
    ).toBeInTheDocument();
  });

  it("mantém a mensagem padrão sem emptyText", () => {
    render(<ProtoVejaMais analysis={null} state="ok" />);
    fireEvent.click(toggle());

    expect(
      screen.getByText(
        "Não há texto disponível para a combinação de filtros selecionada.",
      ),
    ).toBeInTheDocument();
  });
});

// Desenhos do ícone: o "text" do padrão e a gota do Cisternas (`water`).
const TEXT_ICON_PATH = "M4 6h16M4 10h16M4 14h10M4 18h7";
const WATER_ICON_PATH =
  "M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z";

describe("ProtoVejaMais icon", () => {
  beforeEach(stubPanelBrowserApis);

  it("usa o ícone de texto quando nenhum é passado", () => {
    const { container } = render(
      <ProtoVejaMais analysis={analysis("Semiárido.")} state="ok" />,
    );

    expect(
      container.querySelector(`path[d="${TEXT_ICON_PATH}"]`),
    ).not.toBeNull();
    expect(container.querySelector(`path[d="${WATER_ICON_PATH}"]`)).toBeNull();
  });

  it("usa o ícone passado no lugar do texto", () => {
    const { container } = render(
      <ProtoVejaMais
        analysis={analysis("Semiárido.")}
        state="ok"
        icon="water"
      />,
    );

    expect(
      container.querySelector(`path[d="${WATER_ICON_PATH}"]`),
    ).not.toBeNull();
    expect(container.querySelector(`path[d="${TEXT_ICON_PATH}"]`)).toBeNull();
    expect(toggle().textContent).toContain("Veja análise");
  });
});
