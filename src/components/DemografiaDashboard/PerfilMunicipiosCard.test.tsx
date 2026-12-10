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

  // Feedback dos painéis (10/12/2026): um "enter" entre a descrição e a nota
  // do desmembramento, como nos outros cards.
  it("shows the info text in two sibling paragraphs", async () => {
    render(
      <PerfilMunicipiosCard
        data={PANEL}
        place="Nordeste"
        state="ok"
        onRetry={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

    const [first, second] = await Promise.all(
      PERFIL_MUNICIPIOS_INFO.map((text) => screen.findByText(text)),
    );

    expect(PERFIL_MUNICIPIOS_INFO).toHaveLength(2);
    expect(PERFIL_MUNICIPIOS_INFO[0]).toMatch(
      /Ordenado do mais para o menos populoso\.$/,
    );
    expect([first.tagName, second.tagName]).toEqual(["P", "P"]);
    expect(first.parentElement).toBe(second.parentElement);
  });
});
