import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RuaPageFrame } from "@/components/RuaDashboard/RuaPageFrame";
import {
  RUA_LEAD,
  RUA_SAIBA_MAIS_PARAGRAPHS,
} from "@/components/RuaDashboard/ruaTexts";

// A capa usa o router; o teste só olha o "Saiba mais".
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/populacao-em-situacao-de-rua",
}));

describe("RuaPageFrame", () => {
  // Feedback dos painéis (12/2026, aba População em situação de rua, ajustes
  // gerais 1 e 8).
  it("shows the whole Saiba mais under the short title, without Ler mais", () => {
    render(
      <RuaPageFrame macroTheme="Desenvolvimento Social" lead={RUA_LEAD}>
        <div />
      </RuaPageFrame>,
    );

    expect(
      screen.getByRole("heading", { name: "Saiba mais" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ler mais" })).toBeNull();
    RUA_SAIBA_MAIS_PARAGRAPHS.forEach((paragraph) => {
      expect(screen.getByText(paragraph)).toBeVisible();
    });
  });
});
