import { describe, expect, it } from "vitest";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import {
  buildExportacaoWhere,
  comexMunicipios,
  comexPeriodosSql,
  comexRows,
  EXPORTACAO_PERIODOS_SQL,
  EXPORTACAO_ROWS,
} from "@/features/panels/exportacao/exportacaoRows";

const FORTALEZA: ExportacaoFilters = {
  ano: 2026,
  area: "nordeste",
  uf: ["CE"],
  mun: ["2304400"],
  mes: 8,
  visao: "produto",
};

describe("buildExportacaoWhere", () => {
  it("filtra o mês pelo AAAAMM do índice", () => {
    expect(
      buildExportacaoWhere(
        { ano: 2026, area: "nordeste", mes: 8, visao: "geral" },
        { periodo: { kind: "mes" }, byUf: true, byMunicipality: true },
      ),
    ).toEqual({ sql: "nordeste = 'Sim' AND ano_mes = $1", params: [202608] });
  });

  it("pede o mesmo mês em cada ano e numera a seção depois do lugar", () => {
    expect(
      buildExportacaoWhere(FORTALEZA, {
        periodo: { kind: "mesDeCadaAno", anos: [2025, 2026] },
        secao: "Metais comuns",
        byUf: true,
        byMunicipality: true,
      }),
    ).toEqual({
      sql: "nordeste = 'Sim' AND sigla_uf = $1 AND cd_mun = $2 AND ano_mes = ANY($3) AND secao = $4",
      params: ["CE", "2304400", [202508, 202608], "Metais comuns"],
    });
  });

  it("deixa UF e município de fora quando o card não os usa", () => {
    expect(
      buildExportacaoWhere(FORTALEZA, {
        periodo: { kind: "ano" },
        byUf: false,
        byMunicipality: false,
      }),
    ).toEqual({ sql: "nordeste = 'Sim' AND ano = $1", params: [2026] });
  });
});

describe("SQL da matview", () => {
  // Regressão de desempenho: sem o mesmo texto do índice, o Postgres varre
  // os 482 MB da matview.
  it("usa a expressão do índice de ano e mês", () => {
    const expressao = "(m.co_ano * 100 + btrim(m.co_mes)::int)";

    expect(EXPORTACAO_ROWS).toContain(expressao);
    expect(EXPORTACAO_PERIODOS_SQL).toContain(expressao);
  });

  it("só lê exportações", () => {
    expect(EXPORTACAO_ROWS).toContain("m.tipo_operacao = 'Exportação'");
  });

  it("a importação lê só importações, nas três consultas", () => {
    const filtro = "m.tipo_operacao = 'Importação'";

    expect(comexRows("Importação")).toContain(filtro);
    expect(comexMunicipios("Importação")).toContain(filtro);
    expect(comexPeriodosSql("Importação")).toContain(filtro);
    expect(comexRows("Importação")).not.toContain("'Exportação'");
  });
});
