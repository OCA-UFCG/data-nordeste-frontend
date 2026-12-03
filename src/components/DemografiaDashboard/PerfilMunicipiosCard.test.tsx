import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerfilMunicipiosCard } from "@/components/DemografiaDashboard/PerfilMunicipiosCard";
import { PERFIL_MUNICIPIOS_INFO } from "@/components/DemografiaDashboard/perfilTexts";
import { emptyDemografiaPanel } from "@/features/panels/demografia/demografiaPanel";

// O jsdom não tem matchMedia; o ⓘ do card pergunta se a tela é de celular.
const matchMediaFake = (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
});

const PANEL = {
  ...emptyDemografiaPanel({ ano: 2022, area: "nordeste" }),
  mapa: [
    { code: "2304400", name: "Fortaleza", uf: "CE", value: 2_428_708 },
    { code: "2927408", name: "Salvador", uf: "BA", value: 2_417_678 },
  ],
};

describe("PerfilMunicipiosCard", () => {
  beforeEach(() => vi.stubGlobal("matchMedia", matchMediaFake));
  afterEach(() => vi.unstubAllGlobals());

  it("shows the content-review text in the info balloon", async () => {
    render(
      <PerfilMunicipiosCard
        data={PANEL}
        place="Nordeste"
        state="ok"
        onRetry={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

    expect(await screen.findByText(PERFIL_MUNICIPIOS_INFO)).toBeInTheDocument();
  });

  // Pedido de 03/12/2026: tocar no município mostra o balão com a população
  // (antes só havia o `title` nativo no nome, que não abre no celular).
  it("shows the municipality and its population when a row is tapped", () => {
    render(
      <PerfilMunicipiosCard
        data={PANEL}
        place="Nordeste"
        state="ok"
        onRetry={() => undefined}
      />,
    );

    fireEvent.click(screen.getAllByText(/^Salvador/)[0], { detail: 1 });

    expect(screen.getByRole("tooltip")).toHaveTextContent("Salvador");
    expect(screen.getByRole("tooltip")).toHaveTextContent("População");
  });
});
