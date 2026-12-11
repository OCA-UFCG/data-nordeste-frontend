import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerfilSexoCard } from "@/components/DemografiaDashboard/PerfilSexoCard";
import { PERFIL_SEXO_INFO } from "@/components/DemografiaDashboard/perfilTexts";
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
  sexo: { mulheres: 10, homens: 9 },
};

describe("PerfilSexoCard", () => {
  beforeEach(() => vi.stubGlobal("matchMedia", matchMediaFake));
  afterEach(() => vi.unstubAllGlobals());

  // Feedback dos painéis (10/12/2026): um "enter" entre a descrição e a nota
  // do desmembramento, como nos outros cards.
  it("shows the info text in two sibling paragraphs", async () => {
    render(
      <PerfilSexoCard
        data={PANEL}
        place="Nordeste"
        state="ok"
        onRetry={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

    const [first, second] = await Promise.all(
      PERFIL_SEXO_INFO.map((text) => screen.findByText(text)),
    );

    expect(PERFIL_SEXO_INFO).toHaveLength(2);
    expect(PERFIL_SEXO_INFO[0]).toMatch(/no ano selecionados\.$/);
    expect([first.tagName, second.tagName]).toEqual(["P", "P"]);
    expect(first.parentElement).toBe(second.parentElement);
  });
});
