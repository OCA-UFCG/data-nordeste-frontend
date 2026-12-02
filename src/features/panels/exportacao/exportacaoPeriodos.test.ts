import { describe, expect, it } from "vitest";
import {
  candidatosAnoMes,
  loadExportacaoPeriodos,
  loadExportacaoSecoes,
  periodosDe,
} from "@/features/panels/exportacao/exportacaoPeriodos";

type RecordedQuery = { sql: string; params: unknown[] };

// Responde como o gamma: o índice confirma só os meses que existem.
class PeriodosDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly rows: object[]) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rows as Row[];
  };
}

describe("candidatosAnoMes", () => {
  it("prova 2010 e de 2020 até o ano corrente", () => {
    const candidatos = candidatosAnoMes(new Date("2021-03-01T12:00:00Z"));

    expect(candidatos).toHaveLength(36);
    expect(candidatos.slice(0, 2)).toEqual([201001, 201002]);
    expect(candidatos.at(-1)).toBe(202112);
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

describe("loadExportacaoPeriodos", () => {
  it("manda os candidatos num array e lê os AAAAMM confirmados", async () => {
    const fake = new PeriodosDatabaseFake([
      { ano_mes: "202607" },
      { ano_mes: 202608 },
    ]);
    const periodos = await loadExportacaoPeriodos(
      fake.query,
      new Date("2026-12-02T12:00:00Z"),
    );

    expect(periodos).toEqual({ anos: [2026], meses: { 2026: [7, 8] } });
    expect(fake.calls[0].params[0]).toHaveLength(12 * 8);
  });
});

describe("loadExportacaoSecoes", () => {
  it("devolve código e nome das seções", async () => {
    const secao = { codigo: "V", nome: "Produtos minerais" };
    const fake = new PeriodosDatabaseFake([secao]);

    expect(await loadExportacaoSecoes(fake.query)).toEqual([secao]);
    expect(fake.calls[0].sql).toContain("eco_comercio_exterior.sh4");
  });
});
