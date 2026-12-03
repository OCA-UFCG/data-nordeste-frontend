import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  PanelMapNoDataBadge,
  PanelMapNoDataProvider,
} from "@/components/PanelMap/PanelMapNoData";

describe("PanelMapNoDataBadge", () => {
  it("diz o lugar sem dados dentro do provider", () => {
    render(
      <PanelMapNoDataProvider place="Água Branca (PB) · 2022">
        <PanelMapNoDataBadge />
      </PanelMapNoDataProvider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Sem dados para Água Branca (PB) · 2022",
    );
  });

  // Fora do layout "sem dados" o recorte tem dados: o mapa fica sem selo.
  it("não aparece fora do provider", () => {
    render(<PanelMapNoDataBadge />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
