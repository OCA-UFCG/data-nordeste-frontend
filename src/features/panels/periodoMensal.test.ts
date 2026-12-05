import { describe, expect, it } from "vitest";
import {
  anoMes,
  describeMesAno,
  describeMeses,
  mesCurto,
  mesesDoAno,
  mesLabel,
  type PeriodosMensais,
  periodosDe,
  periodosYearRange,
  pickMes,
} from "@/features/panels/periodoMensal";

// Como no gamma em 02/12/2026: 2026 só até agosto.
const PERIODOS: PeriodosMensais = {
  anos: [2026, 2025, 2010],
  meses: {
    2026: [1, 2, 3, 4, 5, 6, 7, 8],
    2025: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    2010: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
};

describe("textos do mês", () => {
  it("escreve o mês como no Figma", () => {
    expect(describeMesAno(10, 2026)).toBe("outubro de 2026");
    expect(mesLabel(3)).toBe("Março");
    expect(mesesDoAno(PERIODOS, 2026)).toHaveLength(8);
  });

  it("abrevia o mês para as categorias dos gráficos", () => {
    expect(mesCurto(8)).toBe("Ago");
  });

  it("descreve os meses de uma série do primeiro ao último", () => {
    expect(describeMeses([1, 8], 2026)).toBe("janeiro a agosto de 2026");
    expect(describeMeses([3], 2026)).toBe("março de 2026");
  });
});

describe("mesesDoAno", () => {
  it("sem a lista do banco, devolve os doze", () => {
    expect(mesesDoAno({ anos: [2026], meses: {} }, 2026)).toHaveLength(12);
  });
});

describe("pickMes", () => {
  it("mantém o mês que o ano tem e troca o que falta pelo último", () => {
    expect(pickMes(PERIODOS, 2025, 10)).toBe(10);
    expect(pickMes(PERIODOS, 2026, 10)).toBe(8);
  });
});

describe("periodosDe", () => {
  it("agrupa os meses por ano, do ano mais recente ao mais antigo", () => {
    expect(periodosDe([202608, 201001, 202607])).toEqual({
      anos: [2026, 2010],
      meses: { 2010: [1], 2026: [7, 8] },
    });
  });
});

describe("anoMes", () => {
  it("monta o AAAAMM", () => {
    expect(anoMes(2010, 1)).toBe(201001);
  });
});

describe("periodosYearRange", () => {
  it("vai do ano mais antigo ao mais recente", () => {
    expect(periodosYearRange({ anos: [2026, 2010], meses: {} })).toEqual({
      first: 2010,
      last: 2026,
      available: [2026, 2010],
    });
  });
});
