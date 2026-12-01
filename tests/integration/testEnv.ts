import { existsSync } from "node:fs";

const LOADED_FLAG = "BOOKADEMY_TEST_ENV_LOADED";

export function loadTestEnv(): void {
  if (process.env[LOADED_FLAG] === "true") {
    return;
  }
  if (existsSync(".env")) {
    process.loadEnvFile(".env");
  }
  const devDatabase = process.env.DB_NAME;
  const testDatabase = process.env.DB_TEST_NAME;
  if (!testDatabase || !testDatabase.includes("test") || testDatabase === devDatabase) {
    throw new Error(
      `Refusing to run integration tests: DB_TEST_NAME must contain "test" and differ from DB_NAME (got "${testDatabase}").`,
    );
  }
  process.env.DB_NAME = testDatabase;
  process.env[LOADED_FLAG] = "true";
}
