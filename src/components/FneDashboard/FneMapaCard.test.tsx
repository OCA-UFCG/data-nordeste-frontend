import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { FneMapaCard } from "@/components/FneDashboard/FneMapaCard";
import { DEFAULT_FNE_FILTERS } from "@/features/panels/fne/fneFilters";

const captured = vi.hoisted(() => ({ mapProps: null as PanelMapProps | null }));

vi.mock("@/components/ProtoPanel/ProtoValuesMapCard", () => ({
  ProtoValuesMapCard: ({ mapProps }: { mapProps: PanelMapProps }) => {
    captured.mapProps = mapProps;

    return null;
  },
}));

describe("FneMapaCard", () => {
  // Revisão dos painéis (14/12/2026): o mapa do FNE volta ao padrão dos outros
  // painéis. Sem `variant: "flat"`, o PanelMap usa o basemap (Satélite/Padrão)
  // e a legenda mostra quantos municípios caem em cada faixa.
  it("usa o mapa com basemap e contagem na legenda", () => {
    render(
      <FneMapaCard
        mapa={[]}
        visao="quantidade"
        selection={DEFAULT_FNE_FILTERS}
        onFiltersChange={() => undefined}
        state="ok"
        onRetry={() => undefined}
      />,
    );

    expect(captured.mapProps?.variant).toBeUndefined();
  });
});
