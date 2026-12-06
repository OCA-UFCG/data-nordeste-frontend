import { describe, expect, it } from "vitest";
import {
  type CagedPerfilRow,
  loadCagedDemografia,
  montarPerfil,
} from "@/features/panels/caged/cagedDemografia";
import type { CagedFilters } from "@/features/panels/caged/cagedFilters";

const FILTERS: CagedFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "demografia",
};

const linha = (
  dimensao: string,
  cd_categoria: number,
  nm_categoria: string,
  saldo: number,
): CagedPerfilRow => ({
  dimensao,
  cd_categoria: String(cd_categoria),
  nm_categoria,
  saldo: String(saldo),
});

// Nordeste, agosto de 2026 no gamma, reduzido.
const PERFIL: CagedPerfilRow[] = [
  linha("sexo", 1, "Homem", 40160),
  linha("sexo", 3, "Mulher", 19196),
  linha("escolaridade", 1, "Analfabeto", 1344),
  linha("escolaridade", 80, "Pós-Graduação completa", 1784),
  linha("escolaridade", 7, "Médio Completo", 34440),
  linha("faixa_etaria", 99, "Desconhecidos", -471),
  linha("faixa_etaria", 1, "Até 17 anos", 1798),
  linha("raca_cor", 9, "Não Identificado", -212),
  linha("raca_cor", 3, "Parda", 48677),
  linha("raca_cor", 1, "Branca", 6860),
];

class CagedDemografiaDatabaseFake {
  readonly calls: { sql: string; params: unknown[] }[] = [];

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });
    if (sql.includes("GROUP BY dimensao")) return PERFIL as Row[];
    if (sql.includes("GROUP BY cd_mun")) {
      return [{ cd_mun: "2611606", sigla_uf: "PE", saldo: "-120" }] as Row[];
    }

    return [];
  };

  callWith(trecho: string) {
    return this.calls.find((call) => call.sql.includes(trecho));
  }
}

describe("montarPerfil", () => {
  it("lê o saldo de cada sexo", () => {
    expect(montarPerfil(PERFIL).sexo).toEqual({
      feminino: 19196,
      masculino: 40160,
    });
  });

  it("deixa o sexo sem dado como null", () => {
    expect(montarPerfil([]).sexo).toEqual({
      feminino: null,
      masculino: null,
    });
  });

  it("ordena escolaridade e faixa etária do maior código para o menor", () => {
    const perfil = montarPerfil(PERFIL);

    expect(perfil.escolaridade.map((item) => item.codigo)).toEqual([80, 7, 1]);
    expect(perfil.faixaEtaria.map((item) => item.nome)).toEqual([
      "Desconhecidos",
      "Até 17 anos",
    ]);
  });

  it("põe raça ou cor na ordem do IBGE e corrige a caixa do nome", () => {
    expect(montarPerfil(PERFIL).racaCor).toEqual([
      { codigo: 1, nome: "Branca", saldo: 6860 },
      { codigo: 3, nome: "Parda", saldo: 48677 },
      { codigo: 9, nome: "Não identificado", saldo: -212 },
    ]);
  });
});

describe("loadCagedDemografia", () => {
  it("lê o perfil da view do perfil com o recorte completo", async () => {
    const fake = new CagedDemografiaDatabaseFake();
    await loadCagedDemografia(fake.query, { ...FILTERS, mun: ["2611606"] });
    const perfil = fake.callWith("GROUP BY dimensao");

    expect(perfil?.sql).toContain("eco_caged.vw_caged_perfil");
    expect(perfil?.params).toContain("2611606");
  });

  // Como o mapa da Exportação: a malha não muda a cada filtro de lugar.
  it("traz o mapa da área da Sudene inteira, com saldo negativo", async () => {
    const fake = new CagedDemografiaDatabaseFake();
    const demografia = await loadCagedDemografia(fake.query, {
      ...FILTERS,
      uf: ["PE"],
    });
    const mapa = fake.callWith("GROUP BY cd_mun");

    expect(mapa?.sql).toContain("sudene = 'Sim'");
    expect(mapa?.params).toEqual([2026, 8]);
    expect(demografia.municipios).toEqual([
      { code: "2611606", uf: "PE", saldo: -120 },
    ]);
  });
});
