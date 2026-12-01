import mysql from "mysql2/promise";
import type { Pool } from "mysql2/promise";
import { isLocalHost, requireEnv } from "./env";

const globalForDb = globalThis as typeof globalThis & { bookademyPool?: Pool };

function createPool(): Pool {
  const host = requireEnv("DB_HOST");
  return mysql.createPool({
    host,
    port: Number(requireEnv("DB_PORT")),
    user: requireEnv("DB_APP_USER"),
    password: requireEnv("DB_APP_PASSWORD"),
    database: requireEnv("DB_NAME"),
    timezone: "Z",
    connectionLimit: 10,
    allowPublicKeyRetrieval: isLocalHost(host),
  });
}

export function getPool(): Pool {
  if (!globalForDb.bookademyPool) {
    globalForDb.bookademyPool = createPool();
  }
  return globalForDb.bookademyPool;
}

export async function closePool(): Promise<void> {
  if (globalForDb.bookademyPool) {
    await globalForDb.bookademyPool.end();
    globalForDb.bookademyPool = undefined;
  }
}
