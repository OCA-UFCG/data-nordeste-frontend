import { describe, expect, it } from "vitest";
import { loadPibComposicao } from "@/features/panels/pib/pibComposicao";

type RecordedQuery = { sql: string; params: unknown[] };

// Fortaleza (CE) em 2021 no gamma (03/12/2026), em R$ mil.
const VAB_FORTALEZA = {
  vab_agropecuaria: "107143",
  vab_industria: "8472592",
  vab_servicos: "41839236",
  vab_adm_publica: "10205847",
};

class PibComposicaoDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly vab: object = VAB_FORTALEZA) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql) as Row[];
  };

  callFor(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }

  private rowsFor(sql: string): object[] {
    if (sql.includes("SUM(vab_agropecuaria)")) return [this.vab];
    if (sql.includes("AS terceiro")) {
      return [
        { maior: "Demais serviços", segundo: "Construção", terceiro: null },
      ];
    }
    if (sql.includes("GROUP BY atividade_maior_vab")) {
      return [
        { atividade: "Demais serviços" },
        { atividade: "Indústrias de transformação" },
      ];
    }

    return [];
  }
}

const NORDESTE = { ano: 2023, area: "nordeste" } as const;

describe("loadPibComposicao", () => {
  it("uses the last year with VAB when the filter year has none", async () => {
    const db = new PibComposicaoDatabaseFake();
    const composicao = await loadPibComposicao(db.query, NORDESTE, 2021);

    expect(composicao?.ano).toBe(2021);
    expect(db.callFor("SUM(vab_agropecuaria)").params).toEqual([2021]);
  });

  it("keeps the filter year when it already has VAB", async () => {
    const db = new PibComposicaoDatabaseFake();
    const composicao = await loadPibComposicao(
      db.query,
      { ...NORDESTE, ano: 2015 },
      2021,
    );

    expect(composicao?.ano).toBe(2015);
  });

  it("reads the three activity columns for one municipality", async () => {
    const db = new PibComposicaoDatabaseFake();
    const composicao = await loadPibComposicao(
      db.query,
      { ...NORDESTE, uf: ["CE"], mun: ["2304400"] },
      2021,
    );

    expect(composicao).toEqual({
      ano: 2021,
      vab: {
        agropecuaria: 107143,
        industria: 8472592,
        servicos: 41839236,
        admPublica: 10205847,
      },
      atividades: ["Demais serviços", "Construção"],
    });
    expect(db.callFor("AS terceiro").params).toEqual([2021, "CE", "2304400"]);
  });

  // Como o card de atividades: a soma do VAB da atividade principal de cada
  // município, as três maiores.
  it("ranks the main activity of each municipality in larger recortes", async () => {
    const db = new PibComposicaoDatabaseFake();
    const composicao = await loadPibComposicao(db.query, NORDESTE, 2021);

    expect(composicao?.atividades).toEqual([
      "Demais serviços",
      "Indústrias de transformação",
    ]);
    expect(db.callFor("GROUP BY atividade_maior_vab").sql).toMatch(
      /ORDER BY SUM\(vab_setor_maior\) DESC, atividade_maior_vab LIMIT 3/,
    );
  });

  it("is null without VAB in the database or in the recorte", async () => {
    const db = new PibComposicaoDatabaseFake({ vab_servicos: null });

    expect(await loadPibComposicao(db.query, NORDESTE, null)).toBeNull();
    expect(await loadPibComposicao(db.query, NORDESTE, 2021)).toBeNull();
  });
});
