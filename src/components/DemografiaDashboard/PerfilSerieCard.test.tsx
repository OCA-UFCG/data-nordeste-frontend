import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PerfilSerieCard } from "@/components/DemografiaDashboard/PerfilSerieCard";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import { emptyDemografiaPanel } from "@/features/panels/demografia/demografiaPanel";

const EMPTY = emptyDemografiaPanel({ ano: 2022, area: "nordeste" });

const renderCard = (serie: typeof EMPTY.serie) =>
  render(
    <PerfilSerieCard
      data={{ ...EMPTY, serie }}
      place="Nordeste"
      state="ok"
      onRetry={() => undefined}
    />,
  );

describe("PerfilSerieCard", () => {
  beforeEach(stubPanelBrowserApis);
  afterEach(() => vi.unstubAllGlobals());

  // Feedback dos painéis (item 10, de 12/12/2026): o subtítulo cita os censos
  // da série, como o card de série do IDHM.
  it("names the census years of the series in the subtitle", () => {
    renderCard([
      { label: "2000", value: 47_741_711 },
      { label: "2010", value: 53_081_950 },
      { label: "2022", value: 54_644_582 },
    ]);

    expect(
      screen.getByText("Nordeste · 2000, 2010 e 2022"),
    ).toBeInTheDocument();
  });

  it("keeps only the place when the series is empty", () => {
    renderCard([]);

    expect(screen.getByText("Nordeste")).toBeInTheDocument();
  });
});
