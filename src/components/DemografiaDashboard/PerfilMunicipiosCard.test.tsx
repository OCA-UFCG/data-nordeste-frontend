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

// Ceará com dois municípios escolhidos: o `mapa` já vem filtrado pela UF.
const CEARA = {
  ...PANEL,
  filters: {
    ano: 2022,
    area: "nordeste" as const,
    uf: ["CE"],
    mun: ["2304400", "2307304"],
  },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [
    { cdMun: "2304400", nome: "Fortaleza (CE)" },
    { cdMun: "2307304", nome: "Juazeiro do Norte (CE)" },
  ],
  mapa: [
    { code: "2304400", name: "Fortaleza", uf: "CE", value: 2_428_708 },
    { code: "2307304", name: "Juazeiro do Norte", uf: "CE", value: 286_120 },
    { code: "2303709", name: "Caucaia", uf: "CE", value: 355_679 },
  ],
};

describe("PerfilMunicipiosCard", () => {
  beforeEach(() => vi.stubGlobal("matchMedia", matchMediaFake));
  afterEach(() => vi.unstubAllGlobals());

  it("is titled Ranking municipal", () => {
    render(
      <PerfilMunicipiosCard
        data={PANEL}
        state="ok"
        onRetry={() => undefined}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Ranking municipal" }),
    ).toBeInTheDocument();
  });

  // Feedback dos painéis (10/12/2026): o ranking não segue o Município.
  it("ranks the whole state and does not name the chosen municipalities", () => {
    render(
      <PerfilMunicipiosCard
        data={CEARA}
        state="ok"
        onRetry={() => undefined}
      />,
    );

    expect(screen.getByTitle("Caucaia (CE)")).toBeInTheDocument();

    // Texto exato: um subtítulo que nomeasse os municípios escolhidos não casa.
    expect(screen.getByText("Nordeste · Ceará · 2022")).toBeInTheDocument();
  });

  // Feedback dos painéis (10/12/2026): um "enter" entre a descrição e a nota
  // do desmembramento, como nos outros cards.
  it("shows the info text in two sibling paragraphs", async () => {
    render(
      <PerfilMunicipiosCard
        data={PANEL}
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
