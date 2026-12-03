import { describe, expect, it } from "vitest";
import { buildPibAnalise } from "@/features/panels/pib/pibAnalise";
import type { PibComposicao } from "@/features/panels/pib/pibComposicao";
import {
  emptyPibPanel,
  type PibPanelData,
} from "@/features/panels/pib/pibPanel";

// Fortaleza (CE) e Nordeste, conferidos no gamma em 03/12/2026. O PIB da
// série vem em reais (`pib_total`); o VAB, em R$ mil.
const FORTALEZA_SERIE = [
  { ano: 2020, pib: 64821581710, perCapita: 24127.63 },
  { ano: 2021, pib: 73436128432, perCapita: 27164.45 },
  { ano: 2022, pib: 81362333000, perCapita: 33500.67 },
  { ano: 2023, pib: 86939832000, perCapita: 35796.74 },
];

const FORTALEZA_2021: PibComposicao = {
  ano: 2021,
  vab: {
    agropecuaria: 107143,
    industria: 8472592,
    servicos: 41839236,
    admPublica: 10205847,
  },
  atividades: [
    "Demais serviços",
    "Comércio e reparação de veículos automotores e motocicletas",
    "Administração, defesa, educação e saúde públicas e seguridade social",
  ],
};

const NORDESTE_SERIE = [
  { ano: 2010, pib: 522769314522, perCapita: 9849.05 },
  { ano: 2022, pib: 1388050465000, perCapita: 25401.43 },
  { ano: 2023, pib: 1513055112000, perCapita: 27681.97 },
];

const panel = (
  parts: Partial<PibPanelData>,
  { ano = 2023, mun }: { ano?: number; mun?: string[] } = {},
): PibPanelData => ({
  ...emptyPibPanel({ ano, area: "nordeste", mun }),
  ...parts,
});

const textsFor = (data: PibPanelData, place: string) =>
  buildPibAnalise({ data, place, placeFull: place })?.blocks.map(
    ({ text }) => text,
  ) ?? [];

const fortaleza = (ano: number, composicao: PibComposicao | null) =>
  panel(
    { serie: FORTALEZA_SERIE, composicao, vabLastYear: 2021 },
    { ano, mun: ["2304400"] },
  );

describe("buildPibAnalise", () => {
  it("follows the data team's wording for one municipality", () => {
    const [panorama, composicao] = textsFor(
      fortaleza(2021, FORTALEZA_2021),
      "Fortaleza (CE)",
    );

    expect(panorama).toBe(
      "Em 2021, o Produto Interno Bruto (PIB) de Fortaleza (CE) foi de R$ 73.436.128 mil, e o PIB per capita, de R$ 27.164,45. Em 2020 (ano anterior), o PIB havia sido de R$ 64.821.582 mil.",
    );
    expect(composicao).toBe(
      "Na composição setorial de 2021, o Valor Adicionado Bruto (VAB) foi de R$ 107.143 mil na agropecuária, R$ 8.472.592 mil na indústria, R$ 41.839.236 mil nos serviços e R$ 10.205.847 mil na administração pública. Atividade com maior VAB: Demais serviços; em seguida, Comércio e reparação de veículos automotores e motocicletas e Administração, defesa, educação e saúde públicas e seguridade social. O PIB per capita expressa uma média da produção por habitante, sem mostrar como a renda se distribui entre as pessoas.",
    );
  });

  it("marks the last year with VAB when the filter year has none yet", () => {
    const [, composicao] = textsFor(
      fortaleza(2023, FORTALEZA_2021),
      "Fortaleza (CE)",
    );

    expect(composicao).toMatch(
      /^Na composição setorial de 2021 \(último ano com VAB\), o Valor/,
    );
  });

  it("speaks of the selected recorte when it is not a single municipality", () => {
    const [panorama] = textsFor(panel({ serie: NORDESTE_SERIE }), "Nordeste");

    expect(panorama).toBe(
      "Em 2023, o Produto Interno Bruto (PIB) do recorte selecionado (Nordeste) foi de R$ 1.513.055.112 mil, e o PIB per capita, de R$ 27.681,97. Em 2022 (ano anterior), o PIB havia sido de R$ 1.388.050.465 mil.",
    );
  });

  it("drops the comparison when the series has no previous year", () => {
    const [panorama] = textsFor(
      panel({ serie: NORDESTE_SERIE }, { ano: 2010 }),
      "Nordeste",
    );

    expect(panorama).not.toContain("ano anterior");
    expect(panorama).toMatch(/de R\$ 9\.849,05\.$/);
  });

  it("shortens the activities sentence when fewer than three exist", () => {
    const [, composicao] = textsFor(
      fortaleza(2021, { ...FORTALEZA_2021, atividades: ["Demais serviços"] }),
      "Fortaleza (CE)",
    );

    expect(composicao).toContain("Atividade com maior VAB: Demais serviços.");
    expect(composicao).not.toContain("em seguida");
  });

  it("keeps only the per capita note without VAB in the database", () => {
    const [, composicao] = textsFor(fortaleza(2023, null), "Fortaleza (CE)");

    expect(composicao).toBe(
      "O PIB per capita expressa uma média da produção por habitante, sem mostrar como a renda se distribui entre as pessoas.",
    );
  });

  it("returns null without PIB for the filter year", () => {
    const data = panel({ serie: NORDESTE_SERIE }, { ano: 2015 });

    expect(buildPibAnalise({ data, place: "X", placeFull: "X" })).toBeNull();
  });

  it("puts the filters in the footnote", () => {
    const analysis = buildPibAnalise({
      data: panel({ serie: NORDESTE_SERIE }),
      place: "Nordeste",
      placeFull: "Todos os municípios do Nordeste",
    });

    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Todos os municípios do Nordeste · 2023.",
    );
  });
});
