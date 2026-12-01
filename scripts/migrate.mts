import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import type { Connection, RowDataPacket } from "mysql2/promise";

const ROOT_DIR = path.join(import.meta.dirname, "..");
const MIGRATIONS_DIR = path.join(ROOT_DIR, "db", "migrations");
const SEED_DIR = path.join(ROOT_DIR, "db", "seed");

type Options = {
  useTestDatabase: boolean;
  withSeed: boolean;
};

function readOptions(args: string[]): Options {
  return {
    useTestDatabase: args.includes("--test"),
    withSeed: args.includes("--seed"),
  };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name} (check your .env file)`);
  }
  return value;
}

function isLocalHost(host: string): boolean {
  return host === "127.0.0.1" || host === "localhost";
}

async function connect(database: string): Promise<Connection> {
  const host = requireEnv("DB_HOST");
  return mysql.createConnection({
    host,
    port: Number(requireEnv("DB_PORT")),
    user: "root",
    password: requireEnv("MYSQL_ROOT_PASSWORD"),
    database,
    timezone: "Z",
    multipleStatements: true,
    allowPublicKeyRetrieval: isLocalHost(host),
  });
}

async function ensureMigrationsTable(connection: Connection): Promise<void> {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) NOT NULL,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (name)
    ) ENGINE = InnoDB
  `);
}

async function getAppliedNames(connection: Connection): Promise<Set<string>> {
  const [rows] = await connection.query<RowDataPacket[]>("SELECT name FROM schema_migrations");
  return new Set(rows.map((row) => String(row.name)));
}

async function listSqlFiles(directory: string): Promise<string[]> {
  const files = await readdir(directory);
  return files.filter((file) => file.endsWith(".sql")).sort();
}

async function applyDirectory(
  connection: Connection,
  directory: string,
  prefix: string,
  applied: Set<string>,
): Promise<number> {
  let count = 0;
  for (const file of await listSqlFiles(directory)) {
    const name = `${prefix}/${file}`;
    if (applied.has(name)) {
      continue;
    }
    const sql = await readFile(path.join(directory, file), "utf8");
    await connection.query(sql);
    await connection.query("INSERT INTO schema_migrations (name) VALUES (?)", [name]);
    console.log(`applied  ${name}`);
    count++;
  }
  return count;
}

async function main(): Promise<void> {
  const options = readOptions(process.argv.slice(2));
  if (options.useTestDatabase && options.withSeed) {
    throw new Error("The test database is never seeded: tests create their own data.");
  }

  const database = requireEnv(options.useTestDatabase ? "DB_TEST_NAME" : "DB_NAME");
  console.log(`database ${database}`);

  const connection = await connect(database);
  try {
    await ensureMigrationsTable(connection);
    const applied = await getAppliedNames(connection);
    let count = await applyDirectory(connection, MIGRATIONS_DIR, "migrations", applied);
    if (options.withSeed) {
      count += await applyDirectory(connection, SEED_DIR, "seed", applied);
    }
    console.log(count === 0 ? "nothing to apply" : `done: ${count} file(s) applied`);
  } finally {
    await connection.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
