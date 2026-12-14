import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MortalidadePageFrame } from "@/components/MortalidadeDashboard/MortalidadePageFrame";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: () => {} }),
}));

const renderFrame = () =>
  render(
    <MortalidadePageFrame macroTheme="Saúde" lead="Capa da mortalidade.">
      <div />
    </MortalidadePageFrame>,
  );

describe("MortalidadePageFrame", () => {
  // Revisão de conteúdo (11/12): o título é só "Saiba mais", como no IDH, e o
  // texto novo abre com a definição do indicador.
  it("titles the section only Saiba mais and opens with the definition", () => {
    renderFrame();

    expect(
      screen.getByRole("heading", { name: "Saiba mais" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/^A mortalidade infantil corresponde ao número/),
    ).toBeInTheDocument();
  });

  // Revisão de conteúdo (11/12): o texto fica todo à vista, sem "Ler mais".
  it("shows the whole text without a Ler mais button", () => {
    renderFrame();

    expect(
      screen.getByText(/^Os dados sobre mortalidade infantil permitem/),
    ).toBeVisible();
    expect(
      screen.getByText(/^Ao examinar esses dados, é possível ampliar/),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "Ler mais" })).toBeNull();
  });
});
