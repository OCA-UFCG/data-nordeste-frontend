import { describe, expect, it } from "vitest";
import {
  buildCagedAnalise,
  CAGED_RESSALVA,
} from "@/features/panels/caged/cagedAnalise";
import {
  CAGED_FALLBACK_PERIODOS,
  defaultCagedFilters,
} from "@/features/panels/caged/cagedFilters";
import {
  type CagedMes,
  type CagedPanelData,
  emptyCagedPanel,
} from "@/features/panels/caged/cagedPanel";

// Nordeste, julho e agosto de 2026, conferidos no gamma em 03/12/2026.
const JULHO: CagedMes = {
  mes: 7,
  admissoes: 300000,
  desligamentos: 280920,
  saldo: 19080,
};

const AGOSTO: CagedMes = {
  mes: 8,
  admissoes: 352116,
  desligamentos: 292760,
  saldo: 59356,
};

// `admissoes` e `saldo` separados: o texto escolhe o setor pelas admissões,
// não pelo saldo.
const setor = (nome: string, admissoes: number, saldo: number) => ({
  nome,
  saldo,
  admissoes,
  desligamentos: admissoes - saldo,
  secoes: [],
});

const buildData = (
  serie: CagedMes[],
  overrides: Partial<CagedPanelData> = {},
): CagedPanelData => {
  const periodos = CAGED_FALLBACK_PERIODOS;
  const filters = { ...defaultCagedFilters(periodos), ano: 2026, mes: 8 };
  const empty = emptyCagedPanel(filters, periodos);

  return {
    ...empty,
    geral: { ...empty.geral, serie },
    setor: {
      setores: [
        setor("Não identificado", 200000, 90000),
        setor("Serviços", 150000, 25104),
        setor("Agropecuária", 160000, 3000),
      ],
      ocupacoes: [{ codigo: "717020", nome: "Servente de Obras", saldo: 4925 }],
    },
    ...overrides,
  };
};

const analise = (data: CagedPanelData) =>
  buildCagedAnalise({ data, place: "Nordeste", placeFull: "Nordeste" });

describe("buildCagedAnalise", () => {
  it("segue o modelo: admissões, desligamentos, saldo, setor e ressalva", () => {
    expect(analise(buildData([JULHO, AGOSTO]))?.blocks).toEqual([
      {
        title: "Panorama",
        text: `Em agosto de 2026, o número de admissões no recorte selecionado (Nordeste) foi de 352.116, e o de desligamentos, de 292.760. O saldo, calculado como admissões menos desligamentos, foi de 59.356 vínculos formais. Setor com maior número de admissões: Agropecuária, com 160.000 admissões. ${CAGED_RESSALVA}`,
      },
    ]);
  });

  it("nomeia o município como no modelo (em Petrolina (PE))", () => {
    const base = buildData([AGOSTO]);
    const data = { ...base, filters: { ...base.filters, mun: ["2611101"] } };
    const text = buildCagedAnalise({
      data,
      place: "Petrolina (PE)",
      placeFull: "Nordeste · Petrolina (PE)",
    })?.blocks[0].text;

    expect(text).toContain("o número de admissões em Petrolina (PE) foi de");
  });

  it("escreve o saldo negativo com o sinal", () => {
    const negativo = { ...AGOSTO, saldo: -1200 };
    const text = analise(buildData([negativo]))?.blocks[0].text;

    expect(text).toContain("foi de -1.200 vínculos formais.");
  });

  it("omite o setor quando só há o não identificado", () => {
    const data = buildData([AGOSTO], {
      setor: {
        setores: [setor("Não identificado", 10, 5)],
        ocupacoes: [],
      },
    });
    const text = analise(data)?.blocks[0].text;

    expect(text).not.toContain("Setor com maior");
    expect(text).toContain(CAGED_RESSALVA);
  });

  it("não há análise sem movimentação no recorte", () => {
    const parado = { mes: 8, admissoes: 0, desligamentos: 0, saldo: 0 };

    expect(analise(buildData([parado]))).toBeNull();
  });
});
