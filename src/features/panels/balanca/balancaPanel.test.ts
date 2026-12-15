import { describe, expect, it, vi } from "vitest";
import type { BalancaFilters } from "@/features/panels/balanca/balancaFilters";
import {
  correnteComercial,
  emptyBalancaPanel,
  loadBalancaPanel,
  saldoComercial,
} from "@/features/panels/balanca/balancaPanel";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";

type RecordedQuery = { sql: string; params: unknown[] };

const PERIODOS: PeriodosMensais = {
  anos: [2026, 2025],
  meses: { 2026: [7, 8], 2025: [8, 9] },
};

const FILTERS: BalancaFilters = { ano: 2026, area: "nordeste", mes: 8 };

// Respostas no formato do `pg` (numéricos como texto), pela consulta de cada
// card; números do Nordeste no gamma (04/12/2026), arredondados.
const RESPOSTAS: [string, object[]][] = [
  ["DISTINCT sigla_uf", [{ sigla_uf: "CE", estado_uf: "Ceará" }]],
  [
    "municipio_uf FROM",
    [{ cd_mun: "2304400", municipio_uf: "Fortaleza (CE)" }],
  ],
  [
    "GROUP BY ano ORDER BY ano",
    [
      { ano: 2025, exportacao: "24780000000", importacao: "27280000000" },
      { ano: "2026", exportacao: "18110000000", importacao: null },
    ],
  ],
  [
    "GROUP BY ano_mes",
    [{ ano_mes: "202608", exportacao: "3010000000", importacao: "2870000000" }],
  ],
  [
    "COALESCE(somas.corrente, 0)",
    [
      { cd_mun: "2304400", sigla_uf: "CE", corrente: "9" },
      { cd_mun: "2300101", sigla_uf: "CE", corrente: "0" },
    ],
  ],
];

const TOTAIS = { exportacao: "3010000000", importacao: "2870000000" };

class BalancaDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  // Trecho do SQL que o "banco" cancela por tempo (o gamma a frio).
  constructor(private readonly timesOut?: string) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });
    if (this.timesOut && sql.includes(this.timesOut))
      throw new Error("canceling statement due to statement timeout");
    const resposta = RESPOSTAS.find(([trecho]) => sql.includes(trecho));

    return (resposta ? resposta[1] : [TOTAIS]) as Row[];
  };

  callWith(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query with "${fragment}" was recorded.`);

    return call;
  }
}

describe("loadBalancaPanel", () => {
  it("converte exportação e importação de cada consulta", async () => {
    const panel = await loadBalancaPanel(
      new BalancaDatabaseFake().query,
      FILTERS,
      PERIODOS,
    );

    expect(panel.totais).toEqual({
      exportacao: 3_010_000_000,
      importacao: 2_870_000_000,
    });
    expect(panel.serieMensal).toEqual([
      { mes: 8, exportacao: 3_010_000_000, importacao: 2_870_000_000 },
    ]);
    expect(panel.serieAnual?.[1]).toEqual({
      ano: 2026,
      exportacao: 18_110_000_000,
      importacao: 0,
    });
    expect(panel.mapa).toEqual([
      { code: "2304400", uf: "CE", corrente: 9 },
      { code: "2300101", uf: "CE", corrente: 0 },
    ]);
  });

  // Regressão (feedback do Higor e do Nathan, 11/12/2026): município sem
  // operação no mês aparecia "Sem dado"; agora o mapa parte de todos os
  // municípios da área e vale US$ 0.
  it("o mapa traz todo município da área, com zero sem operação", async () => {
    const fake = new BalancaDatabaseFake();

    await loadBalancaPanel(fake.query, FILTERS, PERIODOS);
    const { sql } = fake.callWith("COALESCE(somas.corrente, 0)");

    expect(sql).toContain("FROM eco_comercio_exterior.areadeinteresse a");
    expect(sql).toContain("LEFT JOIN");
    expect(sql).not.toContain("HAVING");
  });

  it("pede o mês aos números, o ano à série mensal e nada à anual", async () => {
    const fake = new BalancaDatabaseFake();

    await loadBalancaPanel(fake.query, FILTERS, PERIODOS);

    expect(fake.callWith("GROUP BY ano_mes").params).toEqual([2026]);
    expect(fake.callWith("GROUP BY ano ORDER BY ano").params).toEqual([]);
    expect(fake.callWith("GROUP BY cd_mun").sql).toContain("sudene = 'Sim'");
  });

  it("a série anual que estoura o tempo não derruba o painel", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fake = new BalancaDatabaseFake("GROUP BY ano ORDER BY ano");
    const panel = await loadBalancaPanel(fake.query, FILTERS, PERIODOS);

    expect(panel.serieAnual).toBeNull();
    expect(panel.totais.exportacao).toBe(3_010_000_000);
  });
});

describe("saldo e corrente comercial", () => {
  const valores = { exportacao: 2.59e9, importacao: 2.87e9 };

  it("saldo é exportação menos importação", () => {
    expect(saldoComercial(valores)).toBeCloseTo(-0.28e9);
  });

  it("corrente é exportação mais importação", () => {
    expect(correnteComercial(valores)).toBeCloseTo(5.46e9);
  });
});

describe("emptyBalancaPanel", () => {
  it("guarda os filtros e zera os dados", () => {
    const panel = emptyBalancaPanel(FILTERS, PERIODOS);

    expect(panel.filters).toEqual(FILTERS);
    expect(panel.totais).toEqual({ exportacao: 0, importacao: 0 });
    expect(panel.mapa).toEqual([]);
  });
});
