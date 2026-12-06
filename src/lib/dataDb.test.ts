import { describe, expect, it, vi } from "vitest";
import { DATA_DB_CACHE_SECONDS } from "@/config/revalidation";

type CacheCall = { keyParts: string[]; options: object };

const cacheCalls = vi.hoisted((): CacheCall[] => []);

// Grava a configuração do cache em vez de depender do runtime do Next.
vi.mock("next/cache", () => ({
  unstable_cache: (
    fn: (...args: unknown[]) => unknown,
    keyParts: string[],
    options: object,
  ) => {
    cacheCalls.push({ keyParts, options });

    return fn;
  },
}));

describe("queryDataDb", () => {
  it("caches database reads for a day under a tag that can be revalidated", async () => {
    const { DATA_DB_CACHE_TAG } = await import("@/lib/dataDb");

    expect(cacheCalls).toEqual([
      {
        keyParts: ["data-db-query"],
        options: {
          revalidate: DATA_DB_CACHE_SECONDS,
          tags: [DATA_DB_CACHE_TAG],
        },
      },
    ]);
    expect(DATA_DB_CACHE_SECONDS).toBe(24 * 60 * 60);
  });

  it("identifies the site to the database and keeps connections read-only", async () => {
    const { dataDbPoolConfig } = await import("@/lib/dataDb");

    expect(dataDbPoolConfig("postgres://oca@db/oca_db")).toMatchObject({
      application_name: "data-nordeste-frontend",
      max: 4,
      statement_timeout: 15000,
      options: "-c default_transaction_read_only=on",
    });
  });

  // Regressão (05/12/2026): com 5 s nos dois, PIB e mortalidade falharam com
  // "timeout exceeded when trying to connect" atrás de consultas lentas.
  it("waits longer for a free connection than for opening a new one", async () => {
    const { dataDbClientConfig, dataDbPoolConfig } = await import(
      "@/lib/dataDb"
    );
    const poolConfig = dataDbPoolConfig("postgres://oca@db/oca_db");

    expect(poolConfig.connectionTimeoutMillis).toBe(20000);
    expect(dataDbClientConfig(poolConfig).connectionTimeoutMillis).toBe(5000);
  });

  it("explains a missing connection string with the expected shape", async () => {
    vi.stubEnv("DATA_DB_URL", "");
    const { queryDataDb } = await import("@/lib/dataDb");

    await expect(queryDataDb("SELECT 1", [])).rejects.toThrow(
      'DATA_DB_URL is ""; expected a postgres:// connection string',
    );
    vi.unstubAllEnvs();
  });
});

type StatementCall = { sql: string; params?: unknown[] };

class DataDbPoolFake {
  readonly calls: StatementCall[] = [];
  released: boolean | undefined = undefined;

  // Trecho do SQL que o "banco" recusa, e se o ROLLBACK também falha.
  constructor(
    private readonly fails?: string,
    private readonly rollbackFails = false,
  ) {}

  readonly query = async (sql: string, params?: unknown[]) => {
    this.calls.push({ sql, params });
    if (this.fails && sql.includes(this.fails))
      throw new Error("canceling statement due to statement timeout");
    if (sql === "ROLLBACK" && this.rollbackFails)
      throw new Error("Connection terminated");

    return { rows: [{ total: "1" }] };
  };

  readonly connect = async () => ({
    query: this.query,
    release: (discard?: boolean) => {
      this.released = discard;
    },
  });

  sqls(): string[] {
    return this.calls.map(({ sql }) => sql);
  }
}

describe("runDataDbStatement", () => {
  it("runs a plain query on the pool without a transaction", async () => {
    const { runDataDbStatement } = await import("@/lib/dataDb");
    const fake = new DataDbPoolFake();

    await expect(runDataDbStatement(fake, "SELECT 1", [])).resolves.toEqual([
      { total: "1" },
    ]);
    expect(fake.sqls()).toEqual(["SELECT 1"]);
  });

  it("gives one query its own statement_timeout inside a transaction", async () => {
    const { runDataDbStatement } = await import("@/lib/dataDb");
    const fake = new DataDbPoolFake();

    await runDataDbStatement(fake, "SELECT 2", [7], {
      statementTimeoutMs: 40000,
    });

    expect(fake.sqls()).toEqual([
      "BEGIN",
      "SELECT set_config('statement_timeout', $1, true)",
      "SELECT 2",
      "COMMIT",
    ]);
    expect(fake.calls[1].params).toEqual(["40000"]);
    expect(fake.released).toBe(false);
  });

  it("rolls back and keeps the connection when the query is cancelled", async () => {
    const { runDataDbStatement } = await import("@/lib/dataDb");
    const fake = new DataDbPoolFake("SELECT 3");

    await expect(
      runDataDbStatement(fake, "SELECT 3", [], { statementTimeoutMs: 40000 }),
    ).rejects.toThrow("statement timeout");
    expect(fake.sqls().at(-1)).toBe("ROLLBACK");
    expect(fake.released).toBe(false);
  });

  it("discards the connection when even the rollback fails", async () => {
    const { runDataDbStatement } = await import("@/lib/dataDb");
    const fake = new DataDbPoolFake("SELECT 4", true);

    await expect(
      runDataDbStatement(fake, "SELECT 4", [], { statementTimeoutMs: 40000 }),
    ).rejects.toThrow("statement timeout");
    expect(fake.released).toBe(true);
  });
});

describe("createInFlightSharing", () => {
  it("runs a query once while it is in flight and gives each caller a copy", async () => {
    const { createInFlightSharing } = await import("@/lib/dataDb");
    const share = createInFlightSharing();
    const load = vi.fn(async () => [{ uf: "PE" }]);

    const [first, second] = await Promise.all([
      share("q", load),
      share("q", load),
    ]);

    expect(load).toHaveBeenCalledTimes(1);
    expect(first).toEqual([{ uf: "PE" }]);
    expect(first).not.toBe(second);
  });

  it("runs again once the previous call finished, even after a failure", async () => {
    const { createInFlightSharing } = await import("@/lib/dataDb");
    const share = createInFlightSharing();
    const failing = vi.fn(async () => {
      throw new Error("timeout");
    });

    await expect(share("q", failing)).rejects.toThrow("timeout");
    await expect(share("q", async () => [1])).resolves.toEqual([1]);
    expect(failing).toHaveBeenCalledTimes(1);
  });

  it("keeps different queries apart", async () => {
    const { createInFlightSharing } = await import("@/lib/dataDb");
    const share = createInFlightSharing();
    const load = vi.fn(async () => []);

    await Promise.all([share("a", load), share("b", load)]);

    expect(load).toHaveBeenCalledTimes(2);
  });
});
