import { describe, expect, it } from "vitest";
import { escalaDoSaldo } from "@/features/panels/caged/cagedFormat";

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
