import { describe, expect, it } from "vitest";
import { buildRuaAnalise } from "@/features/panels/rua/ruaAnalise";
import {
  emptyRuaPanel,
  type RuaAno,
  type RuaPanelData,
} from "@/features/panels/rua/ruaPanel";

// Números da tabela bruta `dem_rua.dados_brutos_pop_rua`, conferidos no gamma
// em 02/12/2026.
type Recorte = {
  ano: RuaAno;
  centrosPop: number | null;
  renda: [pobreza: number, baixaRenda: number, acimaMeioSalario: number];
};

const FORTALEZA_2025: Recorte = {
  ano: {
    ano: 2025,
    pessoas: 11362,
    familias: 11062,
    familiasBolsaFamilia: 8282,
    criancas: 1,
    pcd: 260,
    idosos: 102,
  },
  centrosPop: 2,
  renda: [9789, 404, 869],
};

const NORDESTE_2026: Recorte = {
  ano: {
    ano: 2026,
    pessoas: 57836,
    familias: 56266,
    familiasBolsaFamilia: 44011,
    criancas: null,
    pcd: 1821,
    idosos: 546,
  },
  centrosPop: 69,
  renda: [49266, 2135, 4865],
};

const NORDESTE_2022: Recorte = {
  ano: {
    ano: 2022,
    pessoas: 28642,
    familias: 26928,
    familiasBolsaFamilia: 23194,
    criancas: 1561,
    pcd: 515,
    idosos: 224,
  },
  centrosPop: null,
  renda: [26163, 124, 641],
};

const panel = (
  { ano, centrosPop, renda }: Recorte,
  mun?: string[],
): RuaPanelData => ({
  ...emptyRuaPanel({ ano: ano.ano, area: "nordeste", mun }),
  resumo: { pessoas: ano.pessoas ?? 0, centrosPop },
  serie: [ano],
  renda: [
    { faixa: "acimaMeioSalario", familias: renda[2] },
    { faixa: "baixaRenda", familias: renda[1] },
    { faixa: "pobreza", familias: renda[0] },
  ],
});

const textsFor = (data: RuaPanelData, place: string) =>
  buildRuaAnalise({ data, place, placeFull: place })?.blocks.map(
    ({ text }) => text,
  );

describe("buildRuaAnalise", () => {
  it("follows the data team's wording for one municipality", () => {
    const [panorama, renda] =
      textsFor(panel(FORTALEZA_2025, ["2304400"]), "Fortaleza (CE)") ?? [];

    expect(panorama).toBe(
      "Em 2025, Fortaleza (CE) registrou no Cadastro Único um número de pessoas em situação de rua de 11.362 e um número de famílias nessa situação de 11.062. No que se refere aos grupos populacionais específicos em situação de rua, o número de idosos foi de 102 e o de pessoas com deficiência (PcD) foi de 260, ambas as categorias referentes a beneficiários do Benefício de Prestação Continuada (BPC). Esse benefício assistencial garante o pagamento mensal de um salário mínimo às pessoas idosas com 65 anos ou mais de idade e às pessoas com deficiência, independentemente da idade, que atendam aos critérios de elegibilidade estabelecidos na legislação. Nos registros da assistência social, o número de crianças e adolescentes em situação de rua foi de 1.",
    );
    expect(renda).toBe(
      "O número de famílias beneficiárias do Bolsa Família foi de 8.282. Por faixa de renda, o número de famílias foi de 9.789 em situação de pobreza, 404 em baixa renda e 869 com renda acima de meio salário mínimo. Número de Centros POP no município: 2.",
    );
  });

  it("speaks of the recorte, flags March 2026 and drops the children without data", () => {
    const [panorama, renda] = textsFor(panel(NORDESTE_2026), "Nordeste") ?? [];

    expect(panorama).toBe(
      "Em 2026 (dados de março), o recorte selecionado (Nordeste) registrou no Cadastro Único um número de pessoas em situação de rua de 57.836 e um número de famílias nessa situação de 56.266. No que se refere aos grupos populacionais específicos em situação de rua, o número de idosos foi de 546 e o de pessoas com deficiência (PcD) foi de 1.821, ambas as categorias referentes a beneficiários do Benefício de Prestação Continuada (BPC). Esse benefício assistencial garante o pagamento mensal de um salário mínimo às pessoas idosas com 65 anos ou mais de idade e às pessoas com deficiência, independentemente da idade, que atendam aos critérios de elegibilidade estabelecidos na legislação.",
    );
    expect(renda).toContain("Número de Centros POP no recorte: 69.");
  });

  it("drops the Centros POP before they existed (2022)", () => {
    const [panorama, renda] = textsFor(panel(NORDESTE_2022), "Nordeste") ?? [];

    expect(panorama).toContain(
      "o número de crianças e adolescentes em situação de rua foi de 1.561.",
    );
    expect(renda).not.toContain("Centros POP");
  });

  it("drops the BPC sentence when the year has no BPC data", () => {
    const semBpc = {
      ...FORTALEZA_2025,
      ano: { ...FORTALEZA_2025.ano, pcd: null, idosos: null },
    };
    const [panorama] =
      textsFor(panel(semBpc, ["2304400"]), "Fortaleza (CE)") ?? [];

    expect(panorama).not.toContain("BPC");
  });

  it("keeps zero as data", () => {
    const zerado: Recorte = {
      ano: { ...NORDESTE_2026.ano, pessoas: 0, familias: 0, criancas: 0 },
      centrosPop: 0,
      renda: [0, 0, 0],
    };
    const [panorama, renda] =
      textsFor(panel(zerado, ["2610509"]), "Passira (PE)") ?? [];

    expect(panorama).toContain("um número de pessoas em situação de rua de 0");
    expect(renda).toContain("Número de Centros POP no município: 0.");
  });

  it("names the filters in the footnote and has no text without data", () => {
    const analysis = buildRuaAnalise({
      data: panel(NORDESTE_2026),
      place: "Nordeste",
      placeFull: "Nordeste · Ceará",
    });

    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · Ceará · 2026.",
    );
    expect(
      textsFor(emptyRuaPanel({ ano: 2026, area: "nordeste" }), "Nordeste"),
    ).toBeUndefined();
  });
});
