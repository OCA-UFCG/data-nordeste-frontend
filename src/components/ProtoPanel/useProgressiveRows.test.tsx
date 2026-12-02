import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useProgressiveRows } from "@/components/ProtoPanel/useProgressiveRows";

const ROWS = ["a", "b", "c", "d", "e", "f", "g"];

const OPTIONS = { initial: 2, step: 3, margin: 10 };

const ProgressiveListHarness = () => {
  const { listRef, visibleRows, onScroll } = useProgressiveRows<
    string,
    HTMLUListElement
  >(ROWS, OPTIONS);

  return (
    <ul ref={listRef} onScroll={onScroll} aria-label="Lista">
      {visibleRows.map((row) => (
        <li key={row}>{row}</li>
      ))}
    </ul>
  );
};

// O jsdom não tem layout: as medidas de rolagem vêm daqui. A altura do
// conteúdo acompanha as linhas montadas, como no navegador.
const stubListBox = (box: { clientHeight: number; rowHeight: number }) => {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(
    box.clientHeight,
  );
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(
    function (this: HTMLElement) {
      return this.children.length * box.rowHeight;
    },
  );
};

const rowCount = () => screen.getAllByRole("listitem").length;

describe("useProgressiveRows", () => {
  it("renders only the first rows while the list has no layout", () => {
    render(<ProgressiveListHarness />);

    expect(rowCount()).toBe(2);
  });

  it("adds a step when the scroll gets near the end", () => {
    stubListBox({ clientHeight: 100, rowHeight: 100 });
    render(<ProgressiveListHarness />);
    const list = screen.getByRole("list", { name: "Lista" });

    expect(rowCount()).toBe(2);
    list.scrollTop = 95;
    fireEvent.scroll(list);

    expect(rowCount()).toBe(5);
  });

  it("keeps growing on its own while the rows do not fill the box", () => {
    stubListBox({ clientHeight: 1000, rowHeight: 100 });
    render(<ProgressiveListHarness />);

    expect(rowCount()).toBe(ROWS.length);
  });
});
