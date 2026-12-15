import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SaudePageFrame } from "@/components/SaudeDashboard/SaudePageFrame";
import {
  SAUDE_LEAD,
  SAUDE_SAIBA_MAIS_PARAGRAPHS,
} from "@/components/SaudeDashboard/saudeTexts";

// A capa usa o router; o teste só olha o "Saiba mais".
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/estabelecimentos-de-saude",
}));

describe("SaudePageFrame", () => {
  // Feedback dos painéis (12/2026, aba Estabelecimento de saúde, ajustes
  // gerais 1 e 7).
  it("shows the whole Saiba mais under the short title, without Ler mais", () => {
    render(
      <SaudePageFrame macroTheme="Saúde" lead={SAUDE_LEAD}>
        <div />
      </SaudePageFrame>,
    );

    expect(
      screen.getByRole("heading", { name: "Saiba mais" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ler mais" })).toBeNull();
    SAUDE_SAIBA_MAIS_PARAGRAPHS.forEach((paragraph) => {
      expect(screen.getByText(paragraph)).toBeVisible();
    });
  });
});
