import { describe, expect, it } from "vitest";
import {
  escalaDe,
  formatDolares,
  formatDolaresAxis,
  formatEscala,
  formatQuilos,
  formatValorMedio,
} from "@/features/panels/exportacao/exportacaoFormat";

describe("formatos da exportação", () => {
  it("escreve dinheiro e peso como o Figma", () => {
    expect(formatDolares(2_826_480_653)).toBe("$2,83 Bi");
    expect(formatQuilos(3_850_275_751)).toBe("3,85 Bi");
  });

  it("fixa a escala pelo valor de referência", () => {
    expect(formatDolares(5_000_000, 3e9)).toBe("$0,01 Bi");
  });

  it("dá duas casas ao valor médio abaixo de mil e compacta acima", () => {
    expect(formatValorMedio(875.4)).toBe("875,40");
    expect(formatValorMedio(117_551.24)).toBe("117,55 Mil");
  });

  it("tira as casas do tick redondo", () => {
    expect(formatDolaresAxis(2e9)).toBe("$2 Bi");
    expect(formatDolaresAxis(1.5e9)).toBe("$1,5 Bi");
  });

  it("escreve o número sobre o ponto na escala do maior mês", () => {
    expect(formatEscala(2_938_269_285, 3_010_264_161)).toBe("2,94");
    expect(formatEscala(5e8, 3e9)).toBe("0,50");
    expect(escalaDe(3e9)).toBe("bilhões");
    expect(escalaDe(2e6)).toBe("milhões");
    expect(escalaDe(5e3)).toBe("mil");
    expect(escalaDe(10)).toBe("");
  });
});
