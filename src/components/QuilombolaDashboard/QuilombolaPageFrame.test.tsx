import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QuilombolaPageFrame } from "@/components/QuilombolaDashboard/QuilombolaPageFrame";
import { QUILOMBOLA_SAIBA_MAIS_PARAGRAPHS } from "@/components/QuilombolaDashboard/quilombolaTexts";

// O ProtoCover usa o roteador do Next (o voltar da capa).
vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/populacao-quilombola",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("QuilombolaPageFrame", () => {
  // Feedback dos painéis (10/12/2026): o texto inteiro à vista, sem "Ler mais".
  it("keeps Saiba mais always open, without Ler mais", () => {
    render(
      <QuilombolaPageFrame macroTheme="Demografia" lead="Capa">
        <div />
      </QuilombolaPageFrame>,
    );

    expect(screen.queryByRole("button", { name: /Ler mais/ })).toBeNull();
    expect(screen.getByText(QUILOMBOLA_SAIBA_MAIS_PARAGRAPHS[1])).toBeVisible();
  });
});
