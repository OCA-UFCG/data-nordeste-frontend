// Dublê do banco para os testes das abas de etapa do nível de instrução
// (`loadNivelEtapa`, `loadNivelInstrucaoSuperior`, `loadNivelInstrucaoTab`):
// responde a cada consulta pelo trecho de SQL que a identifica e guarda as
// chamadas para os testes conferirem SQL e parâmetros.

type RecordedQuery = { sql: string; params: unknown[] };

// Nordeste em 2022 no gamma (07/12/2026).
export const RESUMO_NORDESTE = { adultos: "4494747", total: "34529135" };

export const NORDESTE_2022 = { ano: 2022, area: "nordeste" } as const;
export const SALVADOR_2022 = {
  ...NORDESTE_2022,
  uf: ["BA"],
  mun: ["2927408"],
};

/**
 * Banco falso das abas de etapa. `resumo` troca a linha dos dois números
 * (ex.: `{ adultos: null, total: null }` para um recorte sem adultos).
 *
 * @example const db = new NivelDatabaseFake(); await loadNivelEtapa(db.query, "medio", NORDESTE_2022); db.callFor("GROUP BY ano")
 */
export class NivelDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly resumo: object = RESUMO_NORDESTE) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql) as Row[];
  };

  callFor(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }

  ranQueryWith(fragment: string): boolean {
    return this.calls.some(({ sql }) => sql.includes(fragment));
  }

  private rowsFor(sql: string): object[] {
    if (sql.includes("DISTINCT sigla_uf")) {
      return [{ sigla_uf: "BA", estado_uf: "Bahia" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2927408", municipio_uf: "Salvador (BA)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    if (sql.includes("GROUP BY ano")) {
      return [
        { ano: 2000, adultos: "779993" },
        { ano: 2010, adultos: "2040531" },
        { ano: 2022, adultos: "4494747" },
      ];
    }
    if (sql.includes("GROUP BY cd_mun")) {
      return [
        {
          cd_mun: "2927408 ",
          sigla_uf: "BA",
          municipio_uf: "Salvador (BA)",
          pct: "21.4291",
        },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf"))
      return [{ sigla_uf: "BA ", pct: "12.04" }];

    return this.chartRowsFor(sql);
  }

  private chartRowsFor(sql: string): object[] {
    if (sql.includes("PARTITION BY cor_ou_raca")) {
      return [{ faixa: "25 a 29 anos", cor: "Parda", share: "14.65" }];
    }
    if (sql.includes("area_formacao AS area")) {
      return [{ area: "Negócios, administração e direito", total: "1321145" }];
    }

    return [this.resumo];
  }
}
