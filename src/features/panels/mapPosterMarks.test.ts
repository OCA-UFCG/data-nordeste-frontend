import { describe, expect, it } from "vitest";
import { buildMapPosterSvg } from "@/features/panels/mapPoster";
import type { MapPosterData } from "@/features/panels/mapPosterData";

// Cartaz mínimo: só o que a seção do mapa precisa.
const DATA: MapPosterData = {
  panelName: "Painel de Cultura",
  icon: "usd",
  accent: "#993F35",
  title: "Mapa dos selecionados por estado - Área da Sudene",
  subtitle: "Selecionados por Estado",
  chips: [],
  legend: [],
  inset: null,
  source: "Fonte: Sudene · Data Nordeste",
};

// Foto de 920 px: no cartaz (460 px de conteúdo) entra pela metade.
const MAP = { dataUrl: "data:image/png;base64,MAPA", width: 920, height: 600 };
const ASSETS = {
  logoDataUrl: "data:image/png;base64,LOGO",
  iconMarkup: '<path d="M0 0"/>',
};

describe("buildMapPosterSvg com marks (números dos círculos)", () => {
  it("escreve cada número na escala da foto, sobre o mapa", () => {
    const { svg } = buildMapPosterSvg(
      { ...DATA, marks: [{ x: 200, y: 100, text: "4", size: 26 }] },
      MAP,
      ASSETS,
    );
    const mark = svg.match(
      /<text x="([\d.]+)" y="([\d.]+)" font-size="13"[^>]*>4<\/text>/,
    );

    expect(mark).not.toBeNull();
    expect(Number(mark?.[1])).toBe(120);
  });

  it("sem marks, o cartaz sai igual", () => {
    const sem = buildMapPosterSvg(DATA, MAP, ASSETS).svg;
    const vazio = buildMapPosterSvg({ ...DATA, marks: [] }, MAP, ASSETS).svg;

    expect(vazio).toBe(sem);
  });

  it("escapa o texto do número", () => {
    const { svg } = buildMapPosterSvg(
      { ...DATA, marks: [{ x: 0, y: 0, text: "<b>", size: 26 }] },
      MAP,
      ASSETS,
    );

    expect(svg).toContain("&lt;b&gt;");
  });
});
