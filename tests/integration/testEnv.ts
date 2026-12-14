import { tmpdir } from "node:os";
import path from "node:path";

export const TEST_DATA_FILE = path.join(tmpdir(), "bookademy-integration-tests", "store.json");

const REDIS_VARIABLES = ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"];

export function loadTestEnv(): void {
  process.env.DATA_FILE = TEST_DATA_FILE;
  for (const name of REDIS_VARIABLES) {
    delete process.env[name];
  }
}
