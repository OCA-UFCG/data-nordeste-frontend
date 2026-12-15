import { describe, expect, it, vi } from "vitest";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import {
  emptyExportacaoPanel,
  loadExportacaoPanel,
} from "@/features/panels/exportacao/exportacaoPanel";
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

const FILTERS: ExportacaoFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

// Respostas no formato do `pg` (numéricos como texto), pela consulta de cada
// card; os números são do Nordeste em agosto de 2026 no gamma, reduzidos.
const RESPOSTAS: [string, object[]][] = [
  ["DISTINCT sigla_uf", [{ sigla_uf: "CE", estado_uf: "Ceará" }]],
  [
    "municipio_uf FROM",
    [{ cd_mun: "2304400", municipio_uf: "Fortaleza (CE)" }],
  ],
  [
    "GROUP BY ano ORDER BY ano",
    [
      { ano: 2025, fob: "2500000000" },
      { ano: "2026", fob: "3010264161" },
    ],
  ],
  [
    "GROUP BY ano_mes",
    [
      { ano_mes: 202607, fob: "2900000000" },
      { ano_mes: "202608", fob: "3010264161" },
    ],
  ],
  [
    "no_pais_por",
    [
      { pais: "China", iso: "156", fob: "900000000" },
      { pais: "Provisão de navios", iso: null, fob: "1000" },
    ],
  ],
  [
    "GROUP BY sigla_uf, estado_uf, ano",
    [
      { sigla_uf: "BA", estado_uf: "Bahia", ano: 2026, fob: "75" },
      { sigla_uf: "CE", estado_uf: "Ceará", ano: 2026, fob: "25" },
    ],
  ],
  [
    "GROUP BY sigla_uf, estado_uf",
    [{ sigla_uf: "BA", estado_uf: "Bahia", fob: "1600000000" }],
  ],
  [
    "GROUP BY secao",
    [
      { nome: "Produtos minerais", fob: "800000000", kg: "3000000000" },
      { nome: "Metais preciosos", fob: "500000000", kg: "4000" },
    ],
  ],
  [
    "GROUP BY produto",
    [
      { nome: "Ouro", fob: "470204960", kg: "4000" },
      { nome: "Soja", fob: "400000000", kg: "900000000" },
    ],
  ],
  ["GROUP BY cd_mun", [{ cd_mun: "2304400", sigla_uf: "CE", fob: "1000" }]],
];

const TOTAIS = { fob: "3010264161", kg: "4747076700" };

class ExportacaoDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  // Trecho do SQL que o "banco" cancela por tempo (o gamma a frio) e, se
  // vierem, respostas que trocam as de RESPOSTAS.
  constructor(
    private readonly timesOut?: string,
    private readonly extras: [string, object[]][] = [],
  ) {}

  readonly query = async <Row>(
    sql: string,
    params: unknown[],
    options?: SqlQueryOptions,
  ) => {
    this.calls.push({ sql, params, options });
    if (this.timesOut && sql.includes(this.timesOut))
      throw new Error("canceling statement due to statement timeout");
    const resposta = [...this.extras, ...RESPOSTAS].find(([trecho]) =>
      sql.includes(trecho),
    );

    return (resposta ? resposta[1] : [TOTAIS]) as Row[];
  };

  callsWith(fragment: string): RecordedQuery[] {
    return this.calls.filter(({ sql }) => sql.includes(fragment));
  }
}

const load = (fake: ExportacaoDatabaseFake, filters = FILTERS) =>
  loadExportacaoPanel(fake.query, filters, PERIODOS, SECOES);

describe("loadExportacaoPanel", () => {
  it("monta a aba Geral com os números convertidos", async () => {
    const panel = await load(new ExportacaoDatabaseFake());

    expect(panel.geral.totais).toEqual({
      fob: 3_010_264_161,
      kg: 4_747_076_700,
    });
    expect(panel.geral.serieAnual).toEqual([
      { ano: 2025, fob: 2_500_000_000 },
      { ano: 2026, fob: 3_010_264_161 },
    ]);
    expect(panel.geral.paises[0]).toEqual({
      nome: "China",
      iso: "156",
      fob: 900_000_000,
    });
    expect(panel.geral.secoesKg[0].nome).toBe("Produtos minerais");
  });

  it("série anual e fatia só pedem os anos que têm o mês", async () => {
    const fake = new ExportacaoDatabaseFake();
    const panel = await load(fake);
    const [serie] = fake.callsWith("GROUP BY ano ORDER BY ano");

    expect(serie.params).toContainEqual([202508, 202608]);
    expect(panel.mercado.anosFatia).toEqual([2025, 2026]);
    expect(panel.mercado.fatias?.[0].partes[2026]).toBe(75);
  });

  it("sem seção, Produto e Mercado reaproveitam a carga da Geral", async () => {
    const fake = new ExportacaoDatabaseFake();
    const panel = await load(fake);

    expect(fake.callsWith("no_pais_por")).toHaveLength(1);
    expect(panel.produto.totais).toEqual(panel.geral.totais);
    expect(panel.mercado.destinos).toEqual(panel.geral.paises);
  });

  it("com seção, filtra Produto e Mercado pelo nome e deixa a Geral inteira", async () => {
    const fake = new ExportacaoDatabaseFake();
    const panel = await load(fake, { ...FILTERS, secao: "V" });
    const comSecao = fake.calls.filter(({ params }) =>
      params.includes("Produtos minerais"),
    );

    expect(panel.filters.secao).toBe("V");
    expect(fake.callsWith("GROUP BY secao")[0].params).not.toContain(
      "Produtos minerais",
    );
    expect(comSecao.map(({ sql }) => sql).join("\n")).toContain(
      "GROUP BY produto",
    );
    expect(fake.callsWith("no_pais_por")).toHaveLength(2);
  });

  it("descarta seção desconhecida", async () => {
    const panel = await load(new ExportacaoDatabaseFake(), {
      ...FILTERS,
      secao: "XXI",
    });

    expect(panel.filters.secao).toBeUndefined();
  });

  it("o mapa municipal pede a área da Sudene inteira", async () => {
    const fake = new ExportacaoDatabaseFake();
    const panel = await load(fake, { ...FILTERS, uf: ["CE"] });
    const [mapa] = fake.callsWith("GROUP BY cd_mun");

    expect(mapa.sql).toContain("sudene = 'Sim'");
    expect(mapa.params).not.toContain("CE");
    expect(panel.mercado.municipios).toEqual([
      { code: "2304400", uf: "CE", fob: 1000 },
    ]);
  });

  // Feedback da aba Produto (12/2026): os cards de produtos rolam a lista
  // inteira, não só os nove do Figma; o valor médio segue com quinze.
  it("traz todos os produtos para as listas com rolagem", async () => {
    const produtos = Array.from({ length: 20 }, (_, index) => ({
      nome: `Produto ${index + 1}`,
      fob: String(1000 - index),
      kg: String(500 - index),
    }));
    const panel = await load(
      new ExportacaoDatabaseFake(undefined, [["GROUP BY produto", produtos]]),
    );

    expect(panel.produto.produtosFob).toHaveLength(20);
    expect(panel.produto.produtosKg).toHaveLength(20);
    expect(panel.produto.valorMedio).toHaveLength(15);
  });

  // Feedback dos painéis (12/2026), ponto 12: o nome do produto vem do
  // dicionário corrigido (eco_comercio_exterior.dic_sh4_nome_corrigido); a
  // matview guarda o nome do Comex Stat, cortado ou com grafia antiga.
  it("usa o nome corrigido dos produtos, não o das seções", async () => {
    const fake = new ExportacaoDatabaseFake();
    await load(fake);
    const [produtos] = fake.callsWith("GROUP BY produto");
    const [secoes] = fake.callsWith("GROUP BY secao");

    expect(produtos.sql).toContain("dic_sh4_nome_corrigido");
    expect(secoes.sql).not.toContain("dic_sh4_nome_corrigido");
  });

  it("valor médio é a soma do valor sobre a soma do peso", async () => {
    const panel = await load(new ExportacaoDatabaseFake());

    expect(panel.produto.valorMedio[0]).toEqual({
      nome: "Ouro",
      valor: 117_551.24,
    });
  });
});

describe("consulta de vários anos lenta", () => {
  // As duas leem ~5 mil páginas soltas a frio: 12 a 23 s no gamma.
  it("só a série anual e a fatia ganham tempo além dos 15 s", async () => {
    const fake = new ExportacaoDatabaseFake();
    await load(fake);
    const comTempoProprio = fake.calls.filter(({ options }) => options);

    expect(comTempoProprio.map(({ sql }) => sql)).toEqual([
      expect.stringContaining("GROUP BY ano ORDER BY ano"),
      expect.stringContaining("GROUP BY sigla_uf, estado_uf, ano"),
    ]);
    expect(comTempoProprio[0].options).toEqual({ statementTimeoutMs: 40000 });
  });

  // Regressão (02/12/2026): março a frio levou 23 s na série anual e na fatia
  // e o painel inteiro caiu no erro.
  it("sem a série anual, só ela fica null", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const panel = await load(
      new ExportacaoDatabaseFake("GROUP BY ano ORDER BY ano"),
    );

    expect(panel.geral.serieAnual).toBeNull();
    expect(panel.geral.totais.fob).toBe(3_010_264_161);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('"event":"exportacao_card_query_failed"'),
    );
  });

  it("sem a fatia, o Mercado mantém o mapa e os destinos", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const panel = await load(
      new ExportacaoDatabaseFake("GROUP BY sigla_uf, estado_uf, ano"),
    );

    expect(panel.mercado.fatias).toBeNull();
    expect(panel.mercado.destinos).toHaveLength(2);
  });

  it("outra consulta que falha continua derrubando a carga", async () => {
    await expect(
      load(new ExportacaoDatabaseFake("GROUP BY produto")),
    ).rejects.toThrow("statement timeout");
  });
});

describe("emptyExportacaoPanel", () => {
  it("guarda filtros e períodos, sem dados", () => {
    const panel = emptyExportacaoPanel(FILTERS, PERIODOS);

    expect(panel.filters).toBe(FILTERS);
    expect(panel.geral.totais).toEqual({ fob: 0, kg: 0 });
    expect(panel.mercado.destinos).toEqual([]);
  });
});
