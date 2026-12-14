import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NivelInstrucaoPageFrame } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoPageFrame";
import { NIVEL_INSTRUCAO_LEAD } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";

// A capa usa o router; o teste só olha o "Saiba mais".
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/nivel-de-instrucao",
}));

describe("NivelInstrucaoPageFrame", () => {
  // Feedback do nível de instrução (12/2026), itens 2 e 3.
  it("shows the whole Saiba mais, with the Obs. in bold", () => {
    render(
      <NivelInstrucaoPageFrame
        macroTheme="Educação"
        lead={NIVEL_INSTRUCAO_LEAD}
      >
        <div />
      </NivelInstrucaoPageFrame>,
    );

    expect(
      screen.getByRole("heading", { name: "Saiba mais" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Ler (mais|menos)/ }),
    ).toBeNull();
    expect(
      screen.getByText(
        /^O nível de instrução representa o grau mais elevado de escolaridade/,
      ),
    ).toBeVisible();
    expect(screen.getByText(/quanto as transformações sociais/)).toBeVisible();
    expect(screen.getByText("Obs.:").tagName).toBe("B");
    expect(
      screen.getByText(/As redes de ensino tiveram até 2010/),
    ).toBeVisible();
  });
});
