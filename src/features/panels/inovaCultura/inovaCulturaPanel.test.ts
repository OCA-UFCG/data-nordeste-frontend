import { describe, expect, it } from "vitest";
import {
  emptyInovaCulturaPanel,
  loadInovaCulturaPanel,
} from "@/features/panels/inovaCultura/inovaCulturaPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Responde pelas tabelas-base, com numeric como texto (como o pg devolve) e
// texto com espaços do cadastro, para testar a limpeza.
class InovaCulturaDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  // Com `withNulls`, a linha vem sem estado e o projeto sem município (NULL no banco).
  // `coordenadas`: latitude e longitude do projeto, como texto (numeric).
  constructor(
    private readonly withNulls = false,
    private readonly coordenadas: object = {},
  ) {}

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
    if (sql.includes("cult_inova.inova")) {
      return [
        {
          uf: " BA ",
          estado: this.withNulls ? null : "Bahia ",
          categoria: "Audiovisual e sua indústria",
          inscritos: 3,
          habilitados: "2",
          selecionados: 1,
        },
      ];
    }

    return [
      {
        titulo_projeto: " Festival de cinema ",
        categoria: "Audiovisual e sua indústria",
        uf: "BA",
        municipio: this.withNulls ? null : "Salvador",
        subvencao: "180000.00",
        contrapartida: "5000.50",
        valor_total: "200000.00",
        ...this.coordenadas,
      },
    ];
  }
}

describe("loadInovaCulturaPanel", () => {
  it("trata texto NULL do banco como vazio em vez de derrubar o painel", async () => {
    const db = new InovaCulturaDatabaseFake(true);
    const panel = await loadInovaCulturaPanel(db.query);

    expect(panel.linhas[0]?.estado).toBe("");
    expect(panel.projetos[0]?.municipio).toBe("");
  });

  it("converte numeric em número e remove espaços do texto", async () => {
    const db = new InovaCulturaDatabaseFake();
    const panel = await loadInovaCulturaPanel(db.query);

    expect(panel.linhas).toEqual([
      {
        uf: "BA",
        estado: "Bahia",
        categoria: "Audiovisual e sua indústria",
        inscritos: 3,
        habilitados: 2,
        selecionados: 1,
      },
    ]);
    expect(panel.projetos).toEqual([
      {
        titulo: "Festival de cinema",
        categoria: "Audiovisual e sua indústria",
        uf: "BA",
        municipio: "Salvador",
        subvencao: 180000,
        contrapartida: 5000.5,
        valorTotal: 200000,
      },
    ]);
  });

  it("lê a posição do projeto como [longitude, latitude]", async () => {
    const db = new InovaCulturaDatabaseFake(false, {
      latitude: "-12.9777",
      longitude: "-38.5016",
    });
    const panel = await loadInovaCulturaPanel(db.query);

    expect(panel.projetos[0]?.posicao).toEqual([-38.5016, -12.9777]);
  });

  it("sem latitude, o projeto fica sem posição", async () => {
    const db = new InovaCulturaDatabaseFake(false, {
      latitude: null,
      longitude: "-38.5016",
    });
    const panel = await loadInovaCulturaPanel(db.query);

    expect(panel.projetos[0]).not.toHaveProperty("posicao");
  });

  it("roda as duas consultas sem parâmetros", async () => {
    const db = new InovaCulturaDatabaseFake();
    await loadInovaCulturaPanel(db.query);

    expect(db.calls).toHaveLength(2);
    expect(db.callFor("cult_inova.inova ").params).toEqual([]);
    expect(db.callFor("cult_inova.selecionados").params).toEqual([]);
  });
});

describe("emptyInovaCulturaPanel", () => {
  it("devolve listas vazias", () => {
    expect(emptyInovaCulturaPanel()).toEqual({ linhas: [], projetos: [] });
  });
});
