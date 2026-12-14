import { describe, expect, it } from "vitest";
import {
  buildMapPoster,
  type MapPosterBase,
  type MapPosterCardInput,
} from "@/features/panels/mapPosterBuild";

const BASE: MapPosterBase = {
  panelName: "Painel de Cultura",
  icon: "usd",
  accent: "#993F35",
  updatedAt: "11/2026",
  chips: ["Estado: Todos"],
  place: "Área da Sudene",
};

const INPUT: MapPosterCardInput = {
  name: "número de projetos selecionados por estado",
  subtitle: "Selecionados por Estado",
  source: "Fonte: Sudene · Data Nordeste",
  indicator: "valores",
  area: "sudene",
  ano: 2025,
  recorte: { uf: [], mun: [] },
  geodata: null,
};

describe("buildMapPoster com legenda própria", () => {
  const legend = [
    {
      label: "Quanto maior o círculo, mais projetos selecionados",
      color: "#993F35",
    },
  ];

  it("usa a legenda do painel no lugar das faixas", () => {
    expect(buildMapPoster(BASE, { ...INPUT, legend }).legend).toEqual(legend);
  });

  it("sem ela, a legenda vem das faixas (vazia sem geodados)", () => {
    expect(buildMapPoster(BASE, INPUT).legend).toEqual([]);
  });
});
