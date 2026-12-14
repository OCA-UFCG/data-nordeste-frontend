import { describe, expect, it } from "vitest";
import { buildSaudeAnalise } from "@/features/panels/saude/saudeAnalise";
import {
  emptySaudePanel,
  type SaudePanelData,
} from "@/features/panels/saude/saudePanel";

// Nordeste e Fortaleza (CE), conferidos no gamma em 03/12/2026.
const NORDESTE: Partial<SaudePanelData> = {
  resumo: { total: 90966, hospitais: 2332, ubs: 16878, postos: 3130 },
  serie: [
    { ano: 2010, total: 46687 },
    { ano: 2025, total: 90966 },
  ],
  categorias: [
    { categoria: "Consultório isolado", total: 23058 },
    { categoria: "Clínica/ Centro de especialidade", total: 20711 },
    { categoria: "Centro de saúde/ Unidade básica", total: 16878 },
  ],
};

const FORTALEZA: Partial<SaudePanelData> = {
  resumo: { total: 7162, hospitais: 89, ubs: 136, postos: 11 },
  serie: [
    { ano: 2010, total: 3864 },
    { ano: 2025, total: 7162 },
  ],
  categorias: [
    { categoria: "Consultório isolado", total: 4457 },
    { categoria: "Clínica/ Centro de especialidade", total: 1855 },
  ],
};

const panel = (
  parts: Partial<SaudePanelData>,
  { ano = 2025, mun }: { ano?: number; mun?: string[] } = {},
): SaudePanelData => ({
  ...emptySaudePanel({ ano, area: "nordeste", mun }),
  ...parts,
});

const textsFor = (data: SaudePanelData, place: string) =>
  buildSaudeAnalise({ data, place, placeFull: place })?.blocks.map(
    ({ text }) => text,
  ) ?? [];

describe("buildSaudeAnalise", () => {
  it("follows the data team's wording for one municipality", () => {
    const [panorama, categorias] = textsFor(
      panel(FORTALEZA, { mun: ["2304400"] }),
      "Fortaleza (CE)",
    );

    expect(panorama).toBe(
      "Em 2025, o número de estabelecimentos de saúde cadastrados no CNES em Fortaleza (CE) foi de 7.162. O número de hospitais foi de 89, o de centros de saúde ou unidades básicas, de 136, e o de postos de saúde, de 11.",
    );
    expect(categorias).toBe(
      "Categoria com maior número de estabelecimentos: Consultório isolado, com 4.457 unidades. Em 2010, o número total de estabelecimentos havia sido de 3.864. A quantidade de unidades, isoladamente, não informa a capacidade de atendimento, a disponibilidade de profissionais ou a qualidade dos serviços.",
    );
  });

  it("speaks of the selected recorte when it is not a single municipality", () => {
    const [panorama] = textsFor(panel(NORDESTE), "Nordeste");

    expect(panorama).toContain(
      "cadastrados no CNES no recorte selecionado (Nordeste) foi de 90.966.",
    );

    // Feedback dos painéis (12/2026): o texto cita só os números dos big
    // numbers; as clínicas (20.711) não estão em nenhum deles.
    expect(panorama).toContain("e o de postos de saúde, de 3.130.");
    expect(panorama).not.toContain("20.711");
  });

  it("drops the 2010 comparison when the filter is already 2010", () => {
    const [, categorias] = textsFor(
      panel({ ...NORDESTE, categorias: [] }, { ano: 2010 }),
      "Nordeste",
    );

    expect(categorias).not.toContain("Em 2010,");
    expect(categorias).toBe(
      "A quantidade de unidades, isoladamente, não informa a capacidade de atendimento, a disponibilidade de profissionais ou a qualidade dos serviços.",
    );
  });

  it("titles the second block with the 2010 scenario, not a series", () => {
    const analysis = buildSaudeAnalise({
      data: panel(NORDESTE),
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analysis?.blocks[1].title).toBe("Categorias e cenário em 2010");
    expect(analysis?.blocks[1].text).toContain(
      "Em 2010, o número total de estabelecimentos havia sido de 46.687.",
    );
  });

  it("returns null without establishments in the recorte", () => {
    expect(
      buildSaudeAnalise({ data: panel({}), place: "X", placeFull: "X" }),
    ).toBeNull();
  });

  it("puts the filters in the footnote", () => {
    const analysis = buildSaudeAnalise({
      data: panel(NORDESTE),
      place: "Nordeste",
      placeFull: "Todos os municípios do Nordeste",
    });

    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Todos os municípios do Nordeste · 2025.",
    );
  });
});
