import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: () => {} }),
}));

describe("ProtoCover", () => {
  // A capa tem um só visual, o claro: aridez e PIB, que não passavam prop,
  // saíam no fundo escuro.
  it("renders the light cover for every panel", () => {
    render(
      <ProtoCover
        tone="aridez"
        icon="users"
        title="Índice de Aridez"
        lead="Texto de abertura"
        macroTheme="Meio Ambiente"
      />,
    );
    const cover = screen.getByRole("heading", { level: 1 }).closest("section");

    expect(cover).toHaveClass("bg-grey-100", "text-grey-1100");
    expect(cover).not.toHaveClass("bg-grey-1000");
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveClass(
      "focus-visible:outline-(--proto-accent-strong)",
    );
  });

  it("labels the date as the update date", () => {
    render(
      <ProtoCover
        tone="pib"
        icon="users"
        title="Produto Interno Bruto (PIB)"
        lead="Texto de abertura"
        macroTheme="Economia e Renda"
        updatedAt="2026-02-25"
      />,
    );

    expect(screen.getByText("Atualizado em: 25/02/26")).toBeInTheDocument();
    expect(screen.queryByText(/Publicado em/)).not.toBeInTheDocument();
  });

  it("uses the longer heading in the h1 and the title in the trail", () => {
    render(
      <ProtoCover
        tone="perfil"
        icon="users"
        title="População em situação de rua"
        heading="População em situação de rua no CadÚnico"
        lead="Texto de abertura"
        macroTheme="Demografia"
      />,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "População em situação de rua no CadÚnico",
    );
    expect(
      screen.getByRole("navigation", { name: "Você está em" }),
    ).toHaveTextContent(/População em situação de rua$/);
  });
});
