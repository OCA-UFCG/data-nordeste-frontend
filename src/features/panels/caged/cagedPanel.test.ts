import { describe, expect, it } from "vitest";
import {
  CAGED_FALLBACK_PERIODOS,
  type CagedFilters,
} from "@/features/panels/caged/cagedFilters";
import {
  emptyCagedPanel,
  loadCagedPanel,
} from "@/features/panels/caged/cagedPanel";

type RecordedQuery = { sql: string; params: unknown[] };

const FILTERS: CagedFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

// Respostas no formato do `pg` (bigint como texto), pela consulta de cada
// card; os números são do Nordeste em agosto de 2026 no gamma, reduzidos.
const RESPOSTAS: [string, object[]][] = [
  [
    "DISTINCT sigla_uf",
    [
      { sigla_uf: "BA", estado_uf: "Bahia" },
      { sigla_uf: "PE", estado_uf: "Pernambuco" },
    ],
  ],
  ["municipio_uf FROM", [{ cd_mun: "2611606", municipio_uf: "Recife (PE)" }]],
  [
    "GROUP BY mes",
    [
      { mes: 7, admissoes: "300000", desligamentos: "280920", saldo: "19080" },
      {
        mes: "8",
        admissoes: "352116",
        desligamentos: "292760",
        saldo: "59356",
      },
    ],
  ],
  [
    "GROUP BY sigla_uf, estado_uf",
    [
      { sigla_uf: "BA", estado_uf: "Bahia", saldo: "11647" },
      { sigla_uf: "PE", estado_uf: "Pernambuco", saldo: "13428" },
      { sigla_uf: "PI", estado_uf: "Piauí", saldo: "-500" },
    ],
  ],
  ["saldo_dezembro", [{ saldo_dezembro: "-63345" }]],
];

// Grava cada consulta e responde pela primeira resposta cujo trecho aparece
// no SQL.
class CagedDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });
    const resposta = RESPOSTAS.find(([trecho]) => sql.includes(trecho));

    return (resposta?.[1] ?? []) as Row[];
  };

  callWith(trecho: string): RecordedQuery | undefined {
    return this.calls.find((call) => call.sql.includes(trecho));
  }
}

describe("loadCagedPanel", () => {
  it("monta a série do ano com os números do banco", async () => {
    const fake = new CagedDatabaseFake();
    const panel = await loadCagedPanel(
      fake.query,
      FILTERS,
      CAGED_FALLBACK_PERIODOS,
    );

    expect(panel.geral.serie.slice(-2)).toEqual([
      { mes: 7, admissoes: 300000, desligamentos: 280920, saldo: 19080 },
      { mes: 8, admissoes: 352116, desligamentos: 292760, saldo: 59356 },
    ]);
    expect(panel.geral.dezembroAnterior).toBe(-63345);
    expect(fake.callWith("saldo_dezembro")?.params).toEqual([2025, 12]);
  });

  // Revisão final: um município sem movimentação em maio sumia com o mês dos
  // gráficos (abril ligado direto a junho).
  it("preenche com zero os meses do ano sem movimentação no recorte", async () => {
    const fake = new CagedDatabaseFake();
    const panel = await loadCagedPanel(
      fake.query,
      FILTERS,
      CAGED_FALLBACK_PERIODOS,
    );

    expect(panel.geral.serie.map((mes) => mes.mes)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ]);
    expect(panel.geral.serie[4]).toEqual({
      mes: 5,
      admissoes: 0,
      desligamentos: 0,
      saldo: 0,
    });
  });

  it("soma todas as UFs da área e mostra só as filtradas", async () => {
    const fake = new CagedDatabaseFake();
    const panel = await loadCagedPanel(
      fake.query,
      { ...FILTERS, uf: ["PE"] },
      CAGED_FALLBACK_PERIODOS,
    );
    const estados = fake.callWith("GROUP BY sigla_uf, estado_uf");

    expect(estados?.params).not.toContain("PE");
    expect(panel.geral.saldoArea).toBe(11647 + 13428 - 500);
    expect(panel.geral.estados).toEqual([
      { sigla: "PE", nome: "Pernambuco", saldo: 13428 },
    ]);
  });

  it("ordena os estados do maior saldo para o menor", async () => {
    const panel = await loadCagedPanel(
      new CagedDatabaseFake().query,
      FILTERS,
      CAGED_FALLBACK_PERIODOS,
    );

    expect(panel.geral.estados.map((estado) => estado.sigla)).toEqual([
      "PE",
      "BA",
      "PI",
    ]);
  });

  it("não consulta dezembro quando o ano anterior não tem dado", async () => {
    const fake = new CagedDatabaseFake();
    const panel = await loadCagedPanel(
      fake.query,
      { ...FILTERS, ano: 2025, mes: 1 },
      CAGED_FALLBACK_PERIODOS,
    );

    expect(panel.geral.dezembroAnterior).toBeNull();
    expect(fake.callWith("saldo_dezembro")).toBeUndefined();
  });
});

describe("emptyCagedPanel", () => {
  it("devolve o painel sem dados, para os cards mostrarem o erro", () => {
    const panel = emptyCagedPanel(FILTERS, CAGED_FALLBACK_PERIODOS);

    expect(panel.geral.serie).toEqual([]);
    expect(panel.geral.estados).toEqual([]);
    expect(panel.filters).toBe(FILTERS);
  });
});
