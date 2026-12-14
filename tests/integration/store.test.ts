import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { ROLE } from "@/domain/types";
import { createReservation } from "@/server/reservations/createReservation";
import {
  createRedisBackend,
  REDIS_DATA_KEY,
  REDIS_VERSION_KEY,
  SAVE_IF_UNCHANGED_SCRIPT,
} from "@/server/store/backends";
import { getDataFilePath, parseStoreData, readStore, useStoreBackend, writeStore } from "@/server/store/store";
import { createResource, createUser, readData } from "./fixtures";

const now = new Date("2027-01-15T12:00:00.000Z");
const slot = {
  start: new Date("2027-01-20T09:00:00.000Z"),
  end: new Date("2027-01-20T10:00:00.000Z"),
};

async function reservationWithEvent(): Promise<number> {
  const teacher = await createUser(ROLE.TEACHER);
  const resourceId = await createResource();
  const result = await createReservation({ userId: teacher.id, resourceId, slot }, now);
  if (!result.ok) {
    throw new Error(`Reservation failed in test: ${result.code}`);
  }
  return result.reservationId;
}

describe("R5 – the history is append-only (replaces the MySQL triggers)", () => {
  it("R5: changing an existing history line is refused and nothing is saved", async () => {
    const reservationId = await reservationWithEvent();
    const before = await readData();
    await expect(
      writeStore((data) => {
        const event = data.reservationEvents.find((item) => item.reservationId === reservationId);
        if (event) {
          event.action = "cancelled";
        }
      }),
    ).rejects.toThrow("append-only");
    expect(await readData()).toEqual(before);
  });

  it("R5: deleting a history line is refused and nothing is saved", async () => {
    await reservationWithEvent();
    const before = await readData();
    await expect(
      writeStore((data) => {
        data.reservationEvents.pop();
      }),
    ).rejects.toThrow("append-only");
    expect(await readData()).toEqual(before);
  });
});

describe("Store – JSON file", () => {
  it("Store: an operation that fails changes nothing (like a transaction rollback)", async () => {
    const before = await readData();
    await expect(
      writeStore((data) => {
        data.users = [];
        throw new Error("failure in the middle of the work");
      }),
    ).rejects.toThrow("failure in the middle of the work");
    expect(await readData()).toEqual(before);
  });

  it("Store: every change is written to the JSON file, and the file is what the application reads", async () => {
    const user = await createUser(ROLE.STUDENT);
    const fileData = parseStoreData(await readFile(getDataFilePath(), "utf8"));
    expect(fileData.users.some((item) => item.id === user.id)).toBe(true);
    expect((await readData()).users.some((item) => item.id === user.id)).toBe(true);
  });

  it("Store: passwords and session tokens are stored hashed in the file, never in clear", async () => {
    const user = await createUser(ROLE.STUDENT);
    const text = await readFile(getDataFilePath(), "utf8");
    const stored = parseStoreData(text).users.find((item) => item.id === user.id);
    expect(stored?.password.startsWith("$2b$")).toBe(true);
    expect(text).not.toContain("Test-password-123");
  });
});

// A small stand-in for the Upstash Redis REST API (same requests and answers), so that the online
// storage can be tested without an Upstash account. It knows the few commands the store uses.
type FakeUpstash = { url: string; values: Map<string, string>; close: () => Promise<void> };

function encode(value: string | null, base64: boolean): string | null {
  return value === null || !base64 ? value : Buffer.from(value, "utf8").toString("base64");
}

function runCommand(values: Map<string, string>, [command = "", ...args]: string[], base64: boolean): unknown {
  const name = command.toLowerCase();
  if (name === "mget") {
    return args.map((key) => encode(values.get(key) ?? null, base64));
  }
  if (name === "eval" && args[0] === SAVE_IF_UNCHANGED_SCRIPT) {
    const [, , dataKey = "", versionKey = "", text = "", expected = ""] = args;
    if ((values.get(versionKey) ?? "0") !== expected) {
      return 0;
    }
    values.set(dataKey, text);
    values.set(versionKey, String(Number(expected) + 1));
    return 1;
  }
  throw new Error(`Command not supported by the fake Upstash server: ${command}`);
}

async function startFakeUpstash(): Promise<FakeUpstash> {
  const values = new Map<string, string>();
  const server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk: Buffer) => {
      body += chunk.toString("utf8");
    });
    request.on("end", () => {
      const parsed = JSON.parse(body) as unknown[];
      const isPipeline = Array.isArray(parsed[0]);
      const commands = (isPipeline ? parsed : [parsed]) as string[][];
      const base64 = request.headers["upstash-encoding"] === "base64";
      const answers = commands.map((command) => ({ result: runCommand(values, command, base64) }));
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify(isPipeline ? answers : answers[0]));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    values,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

describe("Store – online storage (Upstash Redis, used on Vercel)", () => {
  let fake: FakeUpstash | null = null;

  afterEach(async () => {
    useStoreBackend(null);
    await fake?.close();
    fake = null;
  });

  async function useFakeUpstash(): Promise<FakeUpstash> {
    fake = await startFakeUpstash();
    useStoreBackend(createRedisBackend({ url: fake.url, token: "test-token" }));
    return fake;
  }

  it("Online: an empty Redis starts from data/seed.json, and every change is saved as JSON in Redis", async () => {
    const redis = await useFakeUpstash();
    expect(await readStore((data) => data.users.map((user) => user.email))).toEqual([
      "etudiant@gmail.com",
      "peakthedev@gmail.com",
      "gestionnaire@gmail.com",
    ]);

    const user = await createUser(ROLE.TEACHER);
    const saved = parseStoreData(redis.values.get(REDIS_DATA_KEY) ?? "{}");
    expect(saved.users.some((item) => item.id === user.id)).toBe(true);
    expect(redis.values.get(REDIS_VERSION_KEY)).toBe("1");
  });

  it("Online: if another server saved in between, the work is done again on fresh data and nothing is lost", async () => {
    const redis = await useFakeUpstash();
    await createUser(ROLE.STUDENT);
    let attempts = 0;
    await writeStore((data) => {
      attempts += 1;
      if (attempts === 1) {
        const other = parseStoreData(redis.values.get(REDIS_DATA_KEY) ?? "{}");
        other.resources[0] = { ...other.resources[0]!, name: "Renamed by another server" };
        redis.values.set(REDIS_DATA_KEY, JSON.stringify(other));
        redis.values.set(REDIS_VERSION_KEY, String(Number(redis.values.get(REDIS_VERSION_KEY)) + 1));
      }
      data.resources[1] = { ...data.resources[1]!, name: "Renamed by this server" };
    });

    expect(attempts).toBe(2);
    const names = await readStore((data) => data.resources.map((resource) => resource.name));
    expect(names.slice(0, 2)).toEqual(["Renamed by another server", "Renamed by this server"]);
  });
});
