// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

afterEach(cleanup);

const SUMMARY = "O perfil demográfico reúne faixa etária, sexo e cor ou raça.";
const PARAGRAPH = "Os municípios são agrupados pelo porte populacional.";

const renderSaibaMais = (alwaysOpen?: boolean) =>
  render(
    <ProtoSaibaMais
      tone="idh"
      title="Saiba mais"
      summary={SUMMARY}
      paragraphs={[PARAGRAPH]}
      alwaysOpen={alwaysOpen}
      themeHref="/macrothemes/desenvolvimento-social"
    />,
  );

describe("ProtoSaibaMais", () => {
  it("mostra o resumo de cara, sem sanfona no celular", () => {
    renderSaibaMais();

    const summary = screen.getByText(SUMMARY);

    expect(summary.closest(".max-\\[700px\\]\\:hidden")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Expandir Saiba mais" }),
    ).toBeNull();
  });

  it("abre e fecha o texto completo pelo Ler mais", () => {
    renderSaibaMais();
    const readMore = screen.getByRole("button", { name: "Ler mais" });

    expect(readMore.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(readMore);

    expect(readMore.getAttribute("aria-expanded")).toBe("true");
    expect(readMore.textContent).toBe("Ler menos");
  });

  // Feedback do nível de instrução (12/2026), item 2: a "Obs." vem em negrito.
  it("aceita parágrafo com negrito", () => {
    render(
      <ProtoSaibaMais
        tone="idh"
        title="Saiba mais"
        summary={SUMMARY}
        paragraphs={[[{ bold: "Obs.:" }, " texto da observação."]]}
        alwaysOpen
        themeHref={null}
      />,
    );

    expect(screen.getByText("Obs.:").tagName).toBe("B");
    expect(screen.getByText(/texto da observação/).tagName).toBe("P");
  });

  it("com alwaysOpen, mostra os parágrafos sem botão Ler mais", () => {
    renderSaibaMais(true);
    expect(
      screen.queryByRole("button", { name: /Ler (mais|menos)/ }),
    ).toBeNull();
    expect(
      screen.getByText(PARAGRAPH).closest("[aria-hidden]"),
    ).toHaveAttribute("aria-hidden", "false");
  });

  // Feedback da exportação (12/2026): o "Free" de "Free on Board" em itálico
  // também no Saiba mais, que antes só aceitava texto simples.
  it("aceita parágrafos com itálico e negrito, como os ⓘ", () => {
    const { container } = render(
      <ProtoSaibaMais
        tone="pib"
        title="Saiba mais"
        summary={SUMMARY}
        paragraphs={[
          PARAGRAPH,
          ["O valor FOB (", { italic: "Free" }, " on Board) é o preço."],
        ]}
        alwaysOpen
        themeHref={null}
      />,
    );

    expect(screen.getByText(PARAGRAPH)).toBeInTheDocument();
    expect(container.querySelector("p > i")?.textContent).toBe("Free");
    expect(screen.getByText(/on Board\) é o preço\./).textContent).toBe(
      "O valor FOB (Free on Board) é o preço.",
    );
  });
});
