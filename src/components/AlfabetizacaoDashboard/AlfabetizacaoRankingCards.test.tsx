import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AlfabetizacaoEstadosCard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoEstadosCard";
import { AlfabetizacaoFaixasCard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoFaixasCard";
import { ALFABETIZACAO_TEXTS } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import { emptyAlfabetizacaoPanel } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";

const PANEL = {
  ...emptyAlfabetizacaoPanel({ ano: 2022, area: "nordeste" }),
  estados: [
    { sigla: "PE", nome: "Pernambuco", taxa: 86.4 },
    { sigla: "AL", nome: "Alagoas", taxa: 80.1 },
  ],
  faixas: [{ faixa: "15 a 19 anos", homens: 97.2, mulheres: null }],
};

const PROPS = {
  data: PANEL,
  place: "Nordeste",
  texts: ALFABETIZACAO_TEXTS.quilombola,
  state: "ok" as const,
  onRetry: () => undefined,
};

// Pedido de 03/12/2026: as listas de barras da alfabetização quilombola não
// tinham balão; agora abre ao passar o mouse e ao tocar.
describe("Alfabetização ranking tooltips", () => {
  beforeEach(() => stubPanelBrowserApis());
  afterEach(() => vi.unstubAllGlobals());

  it("shows the state and its rate when a state bar is tapped", () => {
    render(<AlfabetizacaoEstadosCard {...PROPS} />);

    fireEvent.click(screen.getByText("Alagoas"), { detail: 1 });

    expect(screen.getByRole("tooltip")).toHaveTextContent("Alagoas");
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Taxa de alfabetização80,1%",
    );
  });

  it("shows men and women of an age band on mouse hover", () => {
    render(<AlfabetizacaoFaixasCard {...PROPS} />);

    fireEvent.pointerEnter(screen.getByText("15 a 19 anos"), {
      pointerType: "mouse",
    });

    const tooltip = screen.getByRole("tooltip");

    expect(tooltip).toHaveTextContent("15 a 19 anos");
    expect(tooltip).toHaveTextContent("Homens97,2%");
    expect(tooltip).toHaveTextContent("Mulheres–");
  });
});
