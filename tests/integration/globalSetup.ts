import { execFileSync } from "node:child_process";
import mysql from "mysql2/promise";
import { isLocalHost, requireEnv } from "@/server/env";
import { loadTestEnv } from "./testEnv";

async function recreateTestDatabase(database: string): Promise<void> {
  const host = requireEnv("DB_HOST");
  const connection = await mysql.createConnection({
    host,
    port: Number(requireEnv("DB_PORT")),
    user: "root",
    password: requireEnv("MYSQL_ROOT_PASSWORD"),
    allowPublicKeyRetrieval: isLocalHost(host),
  });
  try {
    await connection.query(`DROP DATABASE IF EXISTS \`${database}\``);
    await connection.query(`CREATE DATABASE \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
  } finally {
    await connection.end();
  }
}

export default async function setup(): Promise<void> {
  loadTestEnv();
  const testDatabase = requireEnv("DB_TEST_NAME");
  await recreateTestDatabase(testDatabase);
  execFileSync(process.execPath, ["scripts/migrate.mts", "--test"], { stdio: "inherit" });
}
