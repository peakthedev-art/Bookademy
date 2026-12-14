import { tmpdir } from "node:os";
import path from "node:path";

export const TEST_DATA_FILE = path.join(tmpdir(), "bookademy-integration-tests", "store.json");

export function loadTestEnv(): void {
  process.env.DATA_FILE = TEST_DATA_FILE;
}
