import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AnalfabetismoPageFrame } from "@/components/AnalfabetismoDashboard/AnalfabetismoPageFrame";
import {
  ANALFABETISMO_LEAD,
  ANALFABETISMO_SAIBA_MAIS_PARAGRAPHS,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";

// A capa usa o router; o teste só olha o "Saiba mais".
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/analfabetismo",
}));

describe("AnalfabetismoPageFrame", () => {
  // Feedback dos painéis (12/2026, aba Analfabetismo, ajustes gerais 1 e 5).
  it("shows the whole Saiba mais under the short title, without Ler mais", () => {
    render(
      <AnalfabetismoPageFrame macroTheme="Educação" lead={ANALFABETISMO_LEAD}>
        <div />
      </AnalfabetismoPageFrame>,
    );

    expect(
      screen.getByRole("heading", { name: "Saiba mais" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ler mais" })).toBeNull();
    ANALFABETISMO_SAIBA_MAIS_PARAGRAPHS.forEach((paragraph) => {
      expect(screen.getByText(paragraph)).toBeVisible();
    });
  });
});
