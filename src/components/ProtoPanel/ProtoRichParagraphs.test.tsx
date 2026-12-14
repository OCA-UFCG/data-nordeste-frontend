import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";

describe("protoInfoContent", () => {
  it("keeps a plain sentence as it is", () => {
    expect(protoInfoContent("Texto simples.")).toBe("Texto simples.");
  });

  it("renders one paragraph per item, with the bold terms", () => {
    const { container } = render(
      <div>
        {protoInfoContent([
          ["A ", { bold: "taxa de alfabetização" }, " é dada pela proporção."],
          ["Na legenda, 0% indica…"],
        ])}
      </div>,
    );

    expect(container.querySelectorAll("p")).toHaveLength(2);
    expect(screen.getByText("taxa de alfabetização").tagName).toBe("B");
    expect(container.querySelector("p")?.textContent).toBe(
      "A taxa de alfabetização é dada pela proporção.",
    );
  });

  // Feedback da exportação (12/2026): "**valor líquido *Free* on Board
  // (FOB)**", termo estrangeiro em itálico dentro do negrito.
  it("renders italic runs, inside the bold or alone", () => {
    const { container } = render(
      <div>
        {protoInfoContent([
          [
            { bold: "valor líquido " },
            { bold: "Free", italic: true },
            { bold: " on Board" },
            " e ",
            { italic: "drawback" },
          ],
        ])}
      </div>,
    );

    expect(container.querySelector("b > i")?.textContent).toBe("Free");
    expect(container.querySelector("p > i")?.textContent).toBe("drawback");
    expect(container.querySelector("p")?.textContent).toBe(
      "valor líquido Free on Board e drawback",
    );
  });
});
