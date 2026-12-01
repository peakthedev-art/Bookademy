import { afterAll } from "vitest";
import { closePool } from "@/server/db";
import { loadTestEnv } from "./testEnv";

loadTestEnv();

afterAll(async () => {
  await closePool();
});
