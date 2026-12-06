import { describe, expect, it } from "vitest";
import {
  formatSaldoDolares,
  formatSaldoDolaresAxis,
  formatSaldoEscala,
} from "@/features/panels/balanca/balancaFormat";

describe("formatos com sinal da balança", () => {
  it("põe o menos antes do cifrão", () => {
    expect(formatSaldoDolares(-280_000_000)).toBe("−$280,00 Mi");
    expect(formatSaldoDolares(141_917_406)).toBe("$141,92 Mi");
  });

  it("formata os ticks do eixo dos dois lados do zero", () => {
    expect(formatSaldoDolaresAxis(-200_000_000)).toBe("−$200 Mi");
    expect(formatSaldoDolaresAxis(0)).toBe("$0");
  });

  it("escreve o número da coluna na escala do maior valor", () => {
    expect(formatSaldoEscala(-280_000_000, 3_010_000_000)).toBe("−0,28");
  });
});
