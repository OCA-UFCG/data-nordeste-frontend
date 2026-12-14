import { describe, expect, it } from "vitest";
import {
  emptyConservacaoPanel,
  loadConservacaoPanel,
} from "@/features/panels/conservacao/conservacaoPanel";
import type { ConservacaoFilters } from "@/features/panels/conservacao/conservacaoFilters";

type RecordedQuery = { sql: string; params: unknown[] };

const NORDESTE: ConservacaoFilters = { ano: 0, area: "nordeste" };

// Somas do Nordeste no gamma (02/12/2026), todos os anos e esferas.
const RESUMO = { total: "738", area_ha: "25058850.15" };

const GRUPOS = [
  ["Uso Sustentável", "Área de Proteção Ambiental", "18265765.63"],
  ["Proteção Integral", "Parque", "3782170.88"],
  ["Uso Sustentável", "Reserva Extrativista", "1028851.80"],
  ["Proteção Integral", "Estação Ecológica", "1012496.84"],
  ["Proteção Integral", "Refúgio de Vida Silvestre", "389133.34"],
  ["Proteção Integral", "Reserva Biológica", "304144.17"],
  ["Uso Sustentável", "Reserva Particular do Patrimônio Natural", "99819.20"],
  ["Uso Sustentável", "Floresta", "67868.84"],
  ["Proteção Integral", "Monumento Natural", "52208.66"],
  ["Uso Sustentável", "Área de Relevante Interesse Ecológico", "43465.80"],
  ["Uso Sustentável", "Reserva de Desenvolvimento Sustentável", "12924.99"],
].map(([grupo_manejo, cat_manejo, area_ha]) => ({
  grupo_manejo,
  cat_manejo,
  area_ha,
}));

// Responde cada consulta pela etiqueta `/* conservacao:<nome> */` do SQL.
class ConservacaoDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly resumo: object = RESUMO) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql) as Row[];
  };

  callFor(tag: string): RecordedQuery {
    const call = this.calls.find(({ sql }) =>
      sql.includes(`/* conservacao:${tag} */`),
    );

    if (!call) throw new Error(`No query tagged "${tag}" was run.`);

    return call;
  }

  private rowsFor(sql: string): object[] {
    if (sql.includes("DISTINCT sigla_uf")) {
      return [{ sigla_uf: "PE", estado_uf: "Pernambuco" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2611606", municipio_uf: "Recife (PE)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    const rows: Record<string, object[]> = {
      resumo: [this.resumo],
      acumulado: [
        { ano_uc: "1946", area_ha: "70000" },
        { ano_uc: "1948", area_ha: "30000" },
      ],
      maiores: [
        {
          nm_uc: "Área de Proteção Ambiental das Reentrâncias Maranhenses",
          area_ha: "2630000",
        },
      ],
      plano: [{ sim: "140", nao: "473", sem_info: "125" }],
      grupos: GRUPOS,
      manejo: [{ integral: "168", sustentavel: "570" }],
      nomes: [
        { nm_uc: "Parque Natural Municipal do Recife" },
        { nm_uc: "Área de Proteção Ambiental de Guadalupe" },
      ],
      anos: [{ ano: 2025 }, { ano: 1947 }, { ano: 1946 }],
    };
    const tag = Object.keys(rows).find((key) =>
      sql.includes(`/* conservacao:${key} */`),
    );

    return tag ? rows[tag] : [];
  }
}

const load = async (
  filters: ConservacaoFilters = NORDESTE,
  resumo?: object,
) => {
  const db = new ConservacaoDatabaseFake(resumo);
  const panel = await loadConservacaoPanel(db.query, filters);

  return { db, panel };
};

describe("loadConservacaoPanel", () => {
  it("conta e soma cada UC uma vez", async () => {
    const { db, panel } = await load();
    const { sql } = db.callFor("resumo");

    expect(sql).toContain("DISTINCT ON (cd_cnuc)");
    expect(sql).toContain("cd_cnuc IS NOT NULL");
    expect(panel.resumo).toEqual({ total: 738, areaHa: 25058850.15 });
  });

  it("filtra pelos anos marcados e pela esfera", async () => {
    const { db } = await load({
      ...NORDESTE,
      anos: [2025, 1947],
      esfera: "Estadual",
    });
    const { sql, params } = db.callFor("resumo");

    expect(sql).toContain("ano_uc::int = ANY(");
    expect(params).toEqual(expect.arrayContaining([[2025, 1947], "Estadual"]));
  });

  it("sem ano não corta pelo ano de criação", async () => {
    const { db } = await load();

    expect(db.callFor("resumo").sql).not.toContain("ANY(");
  });

  it("o acumulado ignora o Ano e só tem os anos de criação", async () => {
    const { db, panel } = await load({ ...NORDESTE, anos: [2025] });

    expect(db.callFor("acumulado").sql).not.toContain("ANY(");
    expect(panel.acumulado).toEqual([
      { ano: 1946, areaHa: 70000 },
      { ano: 1948, areaHa: 100000 },
    ]);
  });

  it("lista os anos de criação da Área, do mais recente ao mais antigo", async () => {
    const { db, panel } = await load({
      ...NORDESTE,
      uf: ["PE"],
      esfera: "Federal",
    });
    const { sql, params } = db.callFor("anos");

    expect(panel.anos).toEqual([2025, 1947, 1946]);
    expect(sql).toContain("nordeste = 'Sim'");
    expect(params).toEqual([]);
  });

  it("descarta os anos sem UC criada na Área", async () => {
    const { db, panel } = await load({ ...NORDESTE, anos: [2015, 1947] });

    expect(panel.filters.anos).toEqual([1947]);
    expect(db.callFor("resumo").params).toContainEqual([1947]);
  });

  it("nenhum ano marcado não traz UC", async () => {
    const { db, panel } = await load({ ...NORDESTE, anos: [] });

    expect(panel.filters.anos).toEqual([]);
    expect(db.callFor("resumo").sql).toContain("ANY(");
    expect(db.callFor("resumo").params).toContainEqual([]);
  });

  it("sem nenhum ano válido, volta a Todos", async () => {
    const { db, panel } = await load({ ...NORDESTE, anos: [2015] });

    expect(panel.filters.anos).toBeUndefined();
    expect(db.callFor("resumo").sql).not.toContain("ANY(");
  });

  it("monta grupos e plano como o Figma", async () => {
    const { panel } = await load();

    expect(panel.integral.map((bar) => bar.label)).toEqual([
      "Parque",
      "Estação Ecológica",
      "Refúgio de Vida Silvestre",
      "Reserva Biológica",
      "Monumento Natural",
    ]);
    expect(panel.integral[0].areaHa).toBe(3782170.88);
    expect(panel.sustentavel[0]).toEqual({
      label: "Área de Proteção Ambiental",
      areaHa: 18265765.63,
    });
    expect(panel.sustentavel).toHaveLength(6);
    expect(panel.plano).toEqual({ sim: 140, nao: 473, semInfo: 125 });
  });

  it("lista as 15 maiores UCs da maior para a menor", async () => {
    const { db, panel } = await load();

    expect(db.callFor("maiores").sql).toMatch(
      /ORDER BY area_ha DESC, nm_uc\s+LIMIT 15/,
    );
    expect(panel.maiores[0]).toEqual({
      label: "Área de Proteção Ambiental das Reentrâncias Maranhenses",
      areaHa: 2630000,
    });
  });

  // Regressão: UC sem area_ha não entra no ranking (nem como 0 ha).
  it("deixa fora do ranking as UCs sem área", async () => {
    const { db } = await load();

    expect(db.callFor("maiores").sql).toMatch(
      /FROM ucs WHERE area_ha IS NOT NULL\s+ORDER BY/,
    );
  });

  it("recorte sem UC devolve resumo null", async () => {
    const { panel } = await load(NORDESTE, { total: "0", area_ha: null });

    expect(panel.resumo).toBeNull();
  });

  // Regressão: a view repete o município em uma linha por UC; sem DISTINCT,
  // Recife apareceria várias vezes no filtro de Município.
  it("lista cada município uma vez nas opções", async () => {
    const { db } = await load();
    const options = db.calls.find(({ sql }) =>
      sql.includes("municipio_uf FROM"),
    );

    expect(options?.sql).toContain("SELECT DISTINCT TRIM(cd_mun)");
  });

  it("devolve os anos pedidos e o ano territorial 0", async () => {
    const { db, panel } = await load({
      ...NORDESTE,
      anos: [1947],
      esfera: "Federal",
      uf: ["PE"],
    });

    expect(panel.filters).toEqual({
      ano: 0,
      anos: [1947],
      area: "nordeste",
      esfera: "Federal",
      uf: ["PE"],
    });
    expect(panel.ufs).toEqual([{ sigla: "PE", nome: "Pernambuco" }]);
    expect(db.callFor("resumo").params).toContain("PE");
  });

  it("conta as UCs distintas de cada grupo de manejo", async () => {
    const { db, panel } = await load();

    expect(panel.manejo).toEqual({ integral: 168, sustentavel: 570 });
    expect(db.callFor("manejo").sql).toContain("FROM ucs");
  });

  it("lista os nomes das UCs em ordem alfabética com um município", async () => {
    const { db, panel } = await load({ ...NORDESTE, mun: ["2611606"] });

    expect(panel.nomes).toEqual([
      "Área de Proteção Ambiental de Guadalupe",
      "Parque Natural Municipal do Recife",
    ]);
    expect(db.callFor("nomes").sql).toContain("FROM ucs");
  });

  it("não busca os nomes sem um município só", async () => {
    const { db, panel } = await load();

    expect(panel.nomes).toEqual([]);
    expect(() => db.callFor("nomes")).toThrow();
  });
});

describe("emptyConservacaoPanel", () => {
  it("guarda os filtros e não tem dados", () => {
    const panel = emptyConservacaoPanel(NORDESTE);

    expect(panel.filters).toBe(NORDESTE);
    expect(panel.resumo).toBeNull();
    expect(panel.acumulado).toEqual([]);
  });
});
