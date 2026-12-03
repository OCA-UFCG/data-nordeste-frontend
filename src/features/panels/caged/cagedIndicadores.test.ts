import { describe, expect, it } from "vitest";
import {
  cagedNumeros,
  participacaoNoAno,
  percentuaisDosEstados,
  saldoAnterior,
  variacaoMensal,
} from "@/features/panels/caged/cagedIndicadores";
import type { CagedGeral, CagedMes } from "@/features/panels/caged/cagedPanel";

// Nordeste em 2026, conferido no gamma em 03/12/2026.
const SALDOS_2026 = [11013, 14702, 27676, 19489, 25989, 34610, 19080, 59356];

const SERIE_2026: CagedMes[] = SALDOS_2026.map((saldo, index) => ({
  mes: index + 1,
  admissoes: index === 7 ? 352116 : 300000,
  desligamentos: index === 7 ? 292760 : 300000 - saldo,
  saldo,
}));

const GERAL: CagedGeral = {
  serie: SERIE_2026,
  dezembroAnterior: -63345,
  estados: [],
  saldoArea: 59356,
};

// Dezembro de 2025: as nove UFs do Nordeste fecharam negativas.
const DEZEMBRO_2025 = [
  ["SE", -2619],
  ["PB", -2751],
  ["AL", -3014],
  ["PI", -3219],
  ["MA", -5069],
  ["RN", -5539],
  ["PE", -9981],
  ["CE", -11212],
  ["BA", -19941],
].map(([sigla, saldo]) => ({
  sigla: String(sigla),
  nome: String(sigla),
  saldo: Number(saldo),
}));

describe("participacaoNoAno", () => {
  it("divide o saldo do mês pelo acumulado de janeiro até ele", () => {
    expect(participacaoNoAno(SERIE_2026, 8)).toBeCloseTo(28.01, 2);
  });

  it("não se aplica quando o acumulado é zero ou negativo", () => {
    const serie = [
      { mes: 1, admissoes: 10, desligamentos: 110, saldo: -100 },
      { mes: 2, admissoes: 60, desligamentos: 10, saldo: 50 },
    ];

    expect(participacaoNoAno(serie, 2)).toBeNull();
  });
});

describe("variacaoMensal", () => {
  it("compara com o mês anterior", () => {
    expect(variacaoMensal(59356, 19080)).toBeCloseTo(211.09, 2);
  });

  it("usa o valor absoluto do mês anterior negativo", () => {
    expect(variacaoMensal(10, -20)).toBe(150);
  });

  it("não se aplica sem mês anterior ou com ele zerado", () => {
    expect(variacaoMensal(10, 0)).toBeNull();
    expect(variacaoMensal(10, null)).toBeNull();
  });
});

describe("saldoAnterior", () => {
  it("lê o mês anterior da série", () => {
    expect(saldoAnterior(GERAL, 8)).toBe(19080);
  });

  it("em janeiro, usa dezembro do ano anterior", () => {
    expect(saldoAnterior({ ...GERAL, dezembroAnterior: -63345 }, 1)).toBe(
      -63345,
    );
    expect(saldoAnterior({ ...GERAL, dezembroAnterior: null }, 1)).toBeNull();
  });
});

describe("percentuaisDosEstados", () => {
  it("divide o saldo de cada UF pelo da área", () => {
    const [pe] =
      percentuaisDosEstados(
        [
          { sigla: "PE", nome: "Pernambuco", saldo: 13428 },
          { sigla: "BA", nome: "Bahia", saldo: 11647 },
        ],
        59356,
      ) ?? [];

    expect(pe.percentual).toBeCloseTo(22.62, 2);
  });

  it("não se aplica com o saldo da área negativo (dezembro de 2025)", () => {
    expect(percentuaisDosEstados(DEZEMBRO_2025, -63345)).toBeNull();
    expect(percentuaisDosEstados([], 0)).toBeNull();
  });
});

describe("cagedNumeros", () => {
  it("junta os cinco números do mês", () => {
    const numeros = cagedNumeros(GERAL, 8);

    expect(numeros).toMatchObject({
      admissoes: 352116,
      desligamentos: 292760,
      saldo: 59356,
    });
    expect(numeros?.participacao).toBeCloseTo(28.01, 2);
    expect(numeros?.variacao).toBeCloseTo(211.09, 2);
  });

  it("compara janeiro com dezembro do ano anterior", () => {
    expect(cagedNumeros(GERAL, 1)?.variacao).toBeCloseTo(
      ((11013 + 63345) / 63345) * 100,
      6,
    );
  });

  it("devolve null quando o mês não está na série", () => {
    expect(
      cagedNumeros({ ...GERAL, serie: SERIE_2026.slice(0, 7) }, 8),
    ).toBeNull();
  });

  it("devolve null num recorte sem movimentação", () => {
    const parado = [{ mes: 8, admissoes: 0, desligamentos: 0, saldo: 0 }];

    expect(cagedNumeros({ ...GERAL, serie: parado }, 8)).toBeNull();
  });
});
