import { describe, expect, it } from "vitest";
import {
  escalaDoSaldo,
  rotuloDoSaldo,
} from "@/features/panels/caged/cagedFormat";

describe("escalaDoSaldo", () => {
  it("nomeia a escala pelo maior saldo em valor absoluto", () => {
    expect(escalaDoSaldo([5_734, -63_345, 75_293])).toBe("milhares");
    expect(escalaDoSaldo([-1_200_000])).toBe("milhões");
  });

  it("sem escala abaixo de mil (um município pequeno)", () => {
    expect(escalaDoSaldo([12, -40])).toBeNull();
    expect(escalaDoSaldo([])).toBeNull();
  });
});

describe("rotuloDoSaldo", () => {
  it("escreve o saldo na escala do maior mês, com uma casa", () => {
    expect(rotuloDoSaldo(-63_345, 63_345)).toBe("-63,3");
  });

  // Revisão final: o Intl escreve "-0,0" para -20 em milhares.
  it("não escreve zero com sinal de menos", () => {
    expect(rotuloDoSaldo(-20, 1_200)).toBe("0,0");
  });
});
