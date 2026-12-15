import { act, fireEvent, render, screen } from "@testing-library/react";
import type { FeatureCollection } from "geojson";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { WorldBasemapMap } from "@/components/ExportacaoDashboard/WorldBasemapMap";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import type { BasemapKind } from "@/lib/panelMap/basemaps";
import type {
  createWorldMapEngine,
  WorldMapEngine,
  WorldMapEngineOptions,
  WorldMapHover,
} from "@/lib/worldMapEngine";

/** Motor do mapa-múndi para testes: grava as chamadas e emite o hover. */
class WorldMapEngineFake implements WorldMapEngine {
  private hoverListener: ((hover: WorldMapHover | null) => void) | null = null;
  readonly setBasemap = vi.fn<(kind: BasemapKind) => void>();
  readonly setCountries = vi.fn<(countries: FeatureCollection) => void>();
  readonly setFillColor = vi.fn();
  readonly destroy = vi.fn();
  readonly onHover = vi.fn(
    (callback: (hover: WorldMapHover | null) => void) => {
      this.hoverListener = callback;
    },
  );

  emitHover(hover: WorldMapHover | null): void {
    this.hoverListener?.(hover);
  }
}

/** Fábrica que entrega o fake já pronto, ou falha (navegador sem WebGL). */
class WorldMapEngineFactoryFake {
  readonly engine = new WorldMapEngineFake();
  options: WorldMapEngineOptions | null = null;

  constructor(private readonly fails = false) {}

  readonly create: typeof createWorldMapEngine = (_container, options) => {
    this.options = options;
    if (this.fails) options.onError(new Error("sem WebGL"));
    else options.onReady(this.engine);

    return this.engine.destroy;
  };
}

const CHINA = { iso: "156", nomes: ["China"], fob: 2e9 };

const FEATURES = [
  {
    type: "Feature",
    properties: { name: "156" },
    geometry: { type: "Point", coordinates: [0, 0] },
  },
];

// O card guarda o basemap (o mesmo no card e na tela cheia).
const WorldBasemapMapHost = ({
  factory,
}: {
  factory: WorldMapEngineFactoryFake;
}) => {
  const [basemap, setBasemap] = useState<BasemapKind>("padrao");

  return (
    <WorldBasemapMap
      features={FEATURES}
      items={[CHINA]}
      classes={EXPORTACAO_MAP_CLASSES}
      tooltipOf={(iso) =>
        iso === "156" ? { title: "China", value: "Valor FOB: $2 Bi" } : null
      }
      label="Mapa-múndi"
      cooperative
      basemap={basemap}
      onBasemapChange={setBasemap}
      createEngine={factory.create}
    />
  );
};

const renderWorld = (factory = new WorldMapEngineFactoryFake()) => {
  render(<WorldBasemapMapHost factory={factory} />);

  return factory;
};

describe("WorldBasemapMap", () => {
  it("nasce no Padrão, com os gestos cooperativos do card", () => {
    const factory = renderWorld();

    expect(factory.options).toMatchObject({
      basemap: "padrao",
      cooperative: true,
    });
  });

  it("troca para Satélite pelos mesmos botões dos outros painéis", () => {
    const { engine } = renderWorld();

    fireEvent.click(screen.getByRole("button", { name: "Satélite" }));

    expect(engine.setBasemap).toHaveBeenLastCalledWith("satelite");
    expect(screen.getByRole("button", { name: "Satélite" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("entrega a malha e pinta o país na cor da faixa", () => {
    const { engine } = renderWorld();

    expect(engine.setCountries).toHaveBeenCalledWith({
      type: "FeatureCollection",
      features: FEATURES,
    });
    expect(engine.setFillColor).toHaveBeenCalledWith([
      "match",
      ["get", "name"],
      "156",
      "#421608",
      "#d9d9d9",
    ]);
  });

  it("mostra o nome e o valor do país sob o ponteiro", () => {
    const { engine } = renderWorld();

    act(() => engine.emitHover({ iso: "156", x: 40, y: 30 }));

    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "ChinaValor FOB: $2 Bi",
    );
    act(() => engine.emitHover(null));

    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("país sem exportação não tem tooltip", () => {
    const { engine } = renderWorld();

    act(() => engine.emitHover({ iso: "032", x: 40, y: 30 }));

    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("sem WebGL, avisa que o mapa não pôde ser desenhado", () => {
    renderWorld(new WorldMapEngineFactoryFake(true));

    expect(screen.getByText(/não conseguiu desenhar o mapa/)).toBeTruthy();
  });
});
