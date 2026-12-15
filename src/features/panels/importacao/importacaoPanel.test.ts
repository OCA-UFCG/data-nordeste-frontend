import { describe, expect, it, vi } from "vitest";
import type { ImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import {
  comMaiuscula,
  comZeros,
  emptyImportacaoPanel,
  loadImportacaoPanel,
  valorMedioMensal,
} from "@/features/panels/importacao/importacaoPanel";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import type { SqlQueryOptions } from "@/features/panels/territorialSql";

type RecordedQuery = {
  sql: string;
  params: unknown[];
  options?: SqlQueryOptions;
};

const PERIODOS: PeriodosMensais = {
  anos: [2026, 2025, 2010],
  meses: { 2026: [7, 8], 2025: [8, 9], 2010: [1] },
};

const SECOES = [{ codigo: "V", nome: "Produtos minerais" }];

const FILTERS: ImportacaoFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

// Respostas no formato do `pg` (numéricos como texto), pela consulta de cada
// card; a primeira cujo trecho aparece no SQL responde.
const RESPOSTAS: [string, object[]][] = [
  ["DISTINCT sigla_uf", [{ sigla_uf: "PE", estado_uf: "Pernambuco" }]],
  ["municipio_uf FROM", [{ cd_mun: "2607208", municipio_uf: "Ipojuca (PE)" }]],
  [
    "GROUP BY ano ORDER BY ano",
    [
      { ano: 2025, fob: "2220000000" },
      { ano: "2026", fob: "3740000000" },
    ],
  ],
  [
    "GROUP BY ano_mes",
    [
      { ano_mes: 202607, fob: "640", kg: "1000" },
      { ano_mes: "202608", fob: "710", kg: "0" },
    ],
  ],
  [
    "no_pais_por",
    [
      { pais: "Estados Unidos", iso: "840", fob: "1710000000" },
      { pais: "China", iso: "156", fob: "876480000" },
    ],
  ],
  [
    "GROUP BY secao",
    [
      { nome: "Máquinas e aparelhos", fob: "605870000", kg: "10" },
      { nome: "Produtos minerais", fob: "1810000000", kg: "3000000000" },
    ],
  ],
  [
    "GROUP BY produto",
    [
      { nome: "Titânio", fob: "117700", kg: "10" },
      { nome: "Óleos de petróleo", fob: "1150000000", kg: "980010000" },
    ],
  ],
  [
    "LIMIT",
    [
      { cd_mun: "2111300", nome: "São Luís (MA)", fob: "600000000" },
      { cd_mun: "2607208", nome: "Ipojuca (PE)", fob: "550000000" },
    ],
  ],
  ["GROUP BY cd_mun", [{ cd_mun: "2607208", sigla_uf: "PE", fob: "1000" }]],
  [
    "FROM eco_comercio_exterior.areadeinteresse",
    [
      { cd_mun: "2607208", sigla_uf: "PE" },
      { cd_mun: "2600054", sigla_uf: "PE" },
    ],
  ],
];

const TOTAIS = { fob: "3740000000", kg: "3350000000" };

class ImportacaoDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  // Trecho do SQL que o "banco" cancela por tempo (o gamma a frio).
  constructor(private readonly timesOut?: string) {}

  readonly query = async <Row>(
    sql: string,
    params: unknown[],
    options?: SqlQueryOptions,
  ) => {
    this.calls.push({ sql, params, options });
    if (this.timesOut && sql.includes(this.timesOut))
      throw new Error("canceling statement due to statement timeout");
    const resposta = RESPOSTAS.find(([trecho]) => sql.includes(trecho));

    return (resposta ? resposta[1] : [TOTAIS]) as Row[];
  };

  callsWith(fragment: string): RecordedQuery[] {
    return this.calls.filter(({ sql }) => sql.includes(fragment));
  }
}

const load = (fake: ImportacaoDatabaseFake, filters = FILTERS) =>
  loadImportacaoPanel(fake.query, filters, PERIODOS, SECOES);

describe("loadImportacaoPanel", () => {
  it("só lê importações", async () => {
    const fake = new ImportacaoDatabaseFake();
    await load(fake);
    const dados = fake.calls.filter(({ sql }) => sql.includes("vl_fob"));

    expect(dados.length).toBeGreaterThan(0);
    dados.forEach(({ sql }) =>
      expect(sql).toContain("m.tipo_operacao = 'Importação'"),
    );
  });

  it("monta a aba Geral com todos os países e seções, do maior ao menor", async () => {
    const panel = await load(new ImportacaoDatabaseFake());

    expect(panel.geral.totais).toEqual({
      fob: 3_740_000_000,
      kg: 3_350_000_000,
    });
    expect(panel.geral.paises.map((pais) => pais.nome)).toEqual([
      "Estados Unidos",
      "China",
    ]);
    expect(panel.geral.secoes.map((secao) => secao.nome)).toEqual([
      "Produtos minerais",
      "Máquinas e aparelhos",
    ]);
  });

  it("o mapa traz com 0 os municípios da Sudene que não importaram", async () => {
    const panel = await load(new ImportacaoDatabaseFake());

    expect(panel.geral.municipios).toEqual([
      { code: "2607208", uf: "PE", fob: 1000 },
      { code: "2600054", uf: "PE", fob: 0 },
    ]);
  });

  it("sem a lista da área, o mapa segue sem os zeros e a aba não cai", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const panel = await load(
      new ImportacaoDatabaseFake("FROM eco_comercio_exterior.areadeinteresse"),
    );

    expect(panel.geral.municipios).toEqual([
      { code: "2607208", uf: "PE", fob: 1000 },
    ]);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('"card":"mapaZeros"'),
    );
  });

  it("o mapa pede a área da Sudene inteira, sem a seção", async () => {
    const fake = new ImportacaoDatabaseFake();
    const panel = await load(fake, { ...FILTERS, uf: ["PE"], secao: "V" });
    const [mapa] = fake
      .callsWith("GROUP BY cd_mun, sigla_uf HAVING")
      .filter(({ sql }) => !sql.includes("LIMIT"));

    expect(mapa.sql).toContain("sudene = 'Sim'");
    expect(mapa.params).not.toContain("PE");
    expect(mapa.params).not.toContain("Produtos minerais");
    expect(panel.geral.municipios).toContainEqual({
      code: "2607208",
      uf: "PE",
      fob: 1000,
    });
  });

  it("com seção, filtra a aba Por produto e deixa a Geral inteira", async () => {
    const fake = new ImportacaoDatabaseFake();
    const panel = await load(fake, { ...FILTERS, secao: "V" });
    const [maiores] = fake.callsWith("LIMIT");

    expect(panel.filters.secao).toBe("V");
    expect(maiores.params).toContain("Produtos minerais");
    expect(fake.callsWith("GROUP BY secao")[0].params).not.toContain(
      "Produtos minerais",
    );
  });

  it("monta a aba Por produto: valor médio, maiores municípios e produtos", async () => {
    const panel = await load(new ImportacaoDatabaseFake());

    expect(panel.produto.serieValorMedio).toEqual([{ mes: 7, valor: 0.64 }]);
    expect(panel.produto.valorMedio[0]).toEqual({
      nome: "Titânio",
      valor: 11_770,
    });
    expect(panel.produto.maioresMunicipios[0]).toEqual({
      code: "2111300",
      nome: "São Luís (MA)",
      fob: 600_000_000,
    });
    expect(panel.produto.produtosFob[0].nome).toBe("Óleos de petróleo");
  });

  it("sem a série anual, só ela fica null", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const panel = await load(
      new ImportacaoDatabaseFake("GROUP BY ano ORDER BY ano"),
    );

    expect(panel.geral.serieAnual).toBeNull();
    expect(panel.geral.totais.fob).toBe(3_740_000_000);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('"event":"importacao_card_query_failed"'),
    );
  });
});

describe("nomes dos produtos", () => {
  // O dicionário de nomes corrigidos entrou só na exportação (12/2026).
  it("a importação segue com o nome da matview", async () => {
    const fake = new ImportacaoDatabaseFake();
    await loadImportacaoPanel(fake.query, FILTERS, PERIODOS, SECOES);

    expect(fake.callsWith("GROUP BY produto")[0].sql).not.toContain(
      "dic_sh4_nome_corrigido",
    );
  });
});

describe("valorMedioMensal", () => {
  it("divide o valor pelo peso e tira o mês sem peso", () => {
    expect(
      valorMedioMensal([
        { mes: 1, fob: 640, kg: 1000 },
        { mes: 2, fob: 10, kg: 0 },
      ]),
    ).toEqual([{ mes: 1, valor: 0.64 }]);
  });
});

describe("emptyImportacaoPanel", () => {
  it("guarda filtros e períodos, sem dados", () => {
    const panel = emptyImportacaoPanel(FILTERS, PERIODOS);

    expect(panel.filters).toBe(FILTERS);
    expect(panel.geral.totais).toEqual({ fob: 0, kg: 0 });
    expect(panel.produto.maioresMunicipios).toEqual([]);
  });
});

describe("comMaiuscula", () => {
  it("põe só a primeira letra do nome do produto em maiúscula", () => {
    expect(
      comMaiuscula([{ nome: "óleos brutos de petróleo", fob: 1, kg: 2 }]),
    ).toEqual([{ nome: "Óleos brutos de petróleo", fob: 1, kg: 2 }]);
  });
});

describe("comZeros", () => {
  it("mantém quem importou e completa a área com 0, sem repetir", () => {
    expect(
      comZeros(
        [{ code: "1", uf: "PE", fob: 9 }],
        [
          { code: "1", uf: "PE" },
          { code: "2", uf: "PB" },
        ],
      ),
    ).toEqual([
      { code: "1", uf: "PE", fob: 9 },
      { code: "2", uf: "PB", fob: 0 },
    ]);
  });
});
