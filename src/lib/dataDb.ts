import { unstable_cache } from "next/cache";
import { Client, type ClientConfig, Pool, type PoolConfig } from "pg";
import { DATA_DB_CACHE_SECONDS } from "@/config/revalidation";
import type { SqlQuery } from "@/features/panels/territorialSql";

// Nome com que o site aparece no banco (`pg_stat_activity` e log de consultas
// lentas). Sem ele, o node-postgres conecta como `[unknown]` e só dá para
// saber que é o site cruzando o IP com os containers da VM.
export const DATA_DB_APPLICATION_NAME = "data-nordeste-frontend";

// Banco fora do ar (túnel caído, DATA_DB_URL errada) falha rápido.
export const DATA_DB_CONNECT_TIMEOUT_MS = 5000;

// Quanto uma consulta espera na fila por uma das 4 conexões: mais que um
// `statement_timeout` inteiro, para sobreviver a uma consulta lenta na frente.
export const DATA_DB_QUEUE_TIMEOUT_MS = 20000;

/**
 * Configuração de cada conexão nova: a do pool com o tempo de conexão de 5 s.
 *
 * @example dataDbClientConfig({ connectionTimeoutMillis: 20000 }).connectionTimeoutMillis // 5000
 */
export const dataDbClientConfig = (config?: ClientConfig): ClientConfig => ({
  ...config,
  connectionTimeoutMillis: DATA_DB_CONNECT_TIMEOUT_MS,
});

// WARNING: o pg-pool usa o mesmo `connectionTimeoutMillis` para abrir uma
// conexão e para esperar uma livre (pg-pool 3.14, `connect` e `newClient`).
// Com 5 s nos dois, 4 consultas lentas faziam as da fila falharem com
// "timeout exceeded when trying to connect": o PIB e a mortalidade caíram
// assim no gamma (05/12/2026). Este Client separa os dois tempos.
class DataDbClient extends Client {
  constructor(config?: ClientConfig) {
    super(dataDbClientConfig(config));
  }
}

/**
 * Configuração do pool do banco dos painéis: somente leitura, no máximo 4
 * conexões e consultas cortadas em 15 s.
 *
 * @example new Pool(dataDbPoolConfig(process.env.DATA_DB_URL))
 */
export const dataDbPoolConfig = (connectionString: string): PoolConfig => ({
  connectionString,
  application_name: DATA_DB_APPLICATION_NAME,
  max: 4,
  Client: DataDbClient,
  connectionTimeoutMillis: DATA_DB_QUEUE_TIMEOUT_MS,
  statement_timeout: 15000,
  options: "-c default_transaction_read_only=on",
});

let pool: Pool | undefined;

const getPool = (connectionString: string | undefined): Pool => {
  if (!connectionString) {
    throw new Error(
      `DATA_DB_URL is "${connectionString}"; expected a postgres:// connection string to the Data Nordeste database.`,
    );
  }

  if (pool) return pool;

  pool = new Pool(dataDbPoolConfig(connectionString));

  // Sem este listener, um cliente ocioso que cai derruba o processo do Next.
  pool.on("error", (error) => {
    console.error(
      JSON.stringify({
        event: "data_db_idle_client_error",
        message: error.message,
      }),
    );
  });

  return pool;
};

const runDataDbQuery: SqlQuery = async (sql, params) => {
  const result = await getPool(process.env.DATA_DB_URL).query(sql, params);

  return result.rows;
};

export const DATA_DB_CACHE_TAG = "data-db";

// PERF: cada visualização de painel roda ~14 consultas; sem cache, todas iam ao banco.
// A chave inclui os argumentos (SQL e parâmetros); a tag permite revalidateTag.
export const queryDataDb = unstable_cache(runDataDbQuery, ["data-db-query"], {
  revalidate: DATA_DB_CACHE_SECONDS,
  tags: [DATA_DB_CACHE_TAG],
}) as SqlQuery;
