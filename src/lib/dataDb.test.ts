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
