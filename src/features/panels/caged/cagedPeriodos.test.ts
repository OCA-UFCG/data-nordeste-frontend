import { describe, expect, it } from "vitest";
import {
  CAGED_PERIODOS_SQL,
  loadCagedPeriodos,
} from "@/features/panels/caged/cagedPeriodos";

type RecordedQuery = { sql: string; params: unknown[] };

// Responde como o gamma: um AAAAMM por mês com movimentação.
class CagedPeriodosDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly rows: object[]) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rows as Row[];
  };
}

describe("loadCagedPeriodos", () => {
  it("agrupa os AAAAMM do banco por ano, do mais recente ao mais antigo", async () => {
    const fake = new CagedPeriodosDatabaseFake([
      { ano_mes: 202512 },
      { ano_mes: "202601" },
    ]);

    expect(await loadCagedPeriodos(fake.query)).toEqual({
      anos: [2026, 2025],
      meses: { 2025: [12], 2026: [1] },
    });
    expect(fake.calls[0].sql).toBe(CAGED_PERIODOS_SQL);
  });

  it("lê só a view agregada", () => {
    expect(CAGED_PERIODOS_SQL).toContain("eco_caged.vw_caged_setor");
    expect(CAGED_PERIODOS_SQL).not.toContain("mvw_caged_");
  });
});
