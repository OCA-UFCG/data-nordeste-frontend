import { describe, expect, it } from "vitest";
import {
  emptyNivelInstrucaoTab,
  loadNivelInstrucaoTab,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";
import { emptyNivelEtapa } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";

const FILTERS = { ano: 2022, area: "nordeste" } as const;

// Banco sem linhas que só guarda o SQL: basta para saber qual aba consultou.
class NivelTabDatabaseFake {
  readonly sqls: string[] = [];

  readonly query = async <Row>(sql: string): Promise<Row[]> => {
    this.sqls.push(sql);

    return [];
  };

  ran(fragment: string): boolean {
    return this.sqls.some((sql) => sql.includes(fragment));
  }
}

describe("loadNivelInstrucaoTab", () => {
  it("a Geral não consulta as áreas de formação do Ensino Superior", async () => {
    const db = new NivelTabDatabaseFake();
    const tab = await loadNivelInstrucaoTab(db.query, "geral", FILTERS);

    expect(tab.visao).toBe("geral");
    expect(db.ran("vw_area_formacao_geral")).toBe(false);
  });

  it("o Ensino Superior consulta só a aba dele", async () => {
    const db = new NivelTabDatabaseFake();
    const tab = await loadNivelInstrucaoTab(db.query, "superior", FILTERS);

    expect(tab.visao).toBe("superior");
    expect(db.ran("vw_area_formacao_geral")).toBe(true);
    expect(db.ran("GROUP BY sexo")).toBe(false);
  });

  it("o Ensino Fundamental consulta a coluna dele, sem as áreas", async () => {
    const db = new NivelTabDatabaseFake();
    const tab = await loadNivelInstrucaoTab(db.query, "fund", FILTERS);

    expect(tab.visao).toBe("fund");
    expect(db.ran("SUM(fund) AS adultos")).toBe(true);
    expect(db.ran("area_formacao")).toBe(false);
    expect(db.ran("GROUP BY sexo")).toBe(false);
  });
});

describe("emptyNivelInstrucaoTab", () => {
  it("devolve a aba pedida sem dados, com os filtros", () => {
    const superior = emptyNivelInstrucaoTab("superior", FILTERS);

    expect(superior).toMatchObject({
      visao: "superior",
      data: { filters: FILTERS, resumo: null },
    });
    expect(emptyNivelInstrucaoTab("geral", FILTERS).data).toMatchObject({
      niveis: [],
    });
    expect(emptyNivelInstrucaoTab("sem", FILTERS)).toEqual({
      visao: "sem",
      data: emptyNivelEtapa(FILTERS),
    });
  });
});
