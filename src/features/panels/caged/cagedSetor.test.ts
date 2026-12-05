import { describe, expect, it } from "vitest";
import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  agruparSetores,
  CAGED_OCUPACOES_LIMITE,
  type CagedSecaoRow,
  loadCagedSetor,
} from "@/features/panels/caged/cagedSetor";

const FILTERS: CagedFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "setor",
};

const secao = (
  nm_setor: string,
  cd_secao: string,
  saldo: number,
): CagedSecaoRow => ({
  nm_setor,
  cd_secao,
  nm_secao: `Seção ${cd_secao}`,
  admissoes: String(saldo + 100),
  desligamentos: "100",
  saldo: String(saldo),
});

// Nordeste, agosto de 2026 no gamma, reduzido a poucas seções.
const SECOES: CagedSecaoRow[] = [
  secao("Indústria", "B", -11),
  secao("Não identificado", "Z", 50000),
  secao("Serviços", "P", 5998),
  secao("Indústria", "C", 11314),
  secao("Serviços", "J", -86),
  secao("Comércio", "G", 4888),
];

class CagedSetorDatabaseFake {
  readonly calls: { sql: string; params: unknown[] }[] = [];

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });
    if (sql.includes("GROUP BY nm_setor")) return SECOES as Row[];
    if (sql.includes("GROUP BY cd_cbo")) {
      return [
        { cd_cbo: "717020", nm_cbo: "Servente de Obras", saldo: "4925" },
      ] as Row[];
    }

    return [];
  };

  callWith(trecho: string) {
    return this.calls.find((call) => call.sql.includes(trecho));
  }
}

describe("agruparSetores", () => {
  it("soma as seções de cada setor", () => {
    const industria = agruparSetores(SECOES).find(
      (setor) => setor.nome === "Indústria",
    );

    expect(industria).toMatchObject({
      saldo: 11314 - 11,
      admissoes: 11414 + 89,
      desligamentos: 200,
    });
  });

  it("ordena setores e seções pelo saldo, com o não identificado no fim", () => {
    const setores = agruparSetores(SECOES);

    expect(setores.map((setor) => setor.nome)).toEqual([
      "Indústria",
      "Serviços",
      "Comércio",
      "Não identificado",
    ]);
    expect(setores[1].secoes.map((item) => item.codigo)).toEqual(["P", "J"]);
  });

  it("devolve lista vazia sem linhas", () => {
    expect(agruparSetores([])).toEqual([]);
  });
});

describe("loadCagedSetor", () => {
  it("consulta o mês com o recorte completo", async () => {
    const fake = new CagedSetorDatabaseFake();
    await loadCagedSetor(fake.query, { ...FILTERS, uf: ["PE"] });

    expect(fake.callWith("GROUP BY nm_setor")?.params).toEqual(["PE", 2026, 8]);
  });

  it("limita as ocupações às de maior saldo", async () => {
    const fake = new CagedSetorDatabaseFake();
    const setor = await loadCagedSetor(fake.query, FILTERS);
    const sql = fake.callWith("GROUP BY cd_cbo")?.sql ?? "";

    expect(sql).toContain("eco_caged.vw_caged_ocupacao");
    expect(sql).toContain(`LIMIT ${CAGED_OCUPACOES_LIMITE}`);
    expect(setor.ocupacoes).toEqual([
      { codigo: "717020", nome: "Servente de Obras", saldo: 4925 },
    ]);
  });
});
