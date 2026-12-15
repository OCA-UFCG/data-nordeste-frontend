import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { IdhmPageFrame } from "@/components/IdhmDashboard/IdhmPageFrame";
import {
  IDHM_LEAD,
  IDHM_SAIBA_MAIS_PARAGRAPHS,
} from "@/components/IdhmDashboard/idhmTexts";

// A capa usa o router; o teste só olha o "Saiba mais".
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/idhm",
}));

describe("IdhmPageFrame", () => {
  // Pedido da revisão (15/12/2026): o "Saiba mais" do IDHM aberto, sem
  // "Ler mais", como nos demais painéis.
  it("shows the whole Saiba mais under the short title, without Ler mais", () => {
    render(
      <IdhmPageFrame macroTheme="Desenvolvimento Social" lead={IDHM_LEAD}>
        <div />
      </IdhmPageFrame>,
    );

    expect(
      screen.getByRole("heading", { name: "Saiba mais" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ler mais" })).toBeNull();
    IDHM_SAIBA_MAIS_PARAGRAPHS.forEach((paragraph) => {
      expect(screen.getByText(paragraph)).toBeVisible();
    });
  });
});
