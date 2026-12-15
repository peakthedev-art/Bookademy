import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";
import seed from "../../../data/seed.json";
import type { StoreData } from "./records";

// Where the JSON is kept: a local file (development, tests) or one key in Upstash Redis (online, on Vercel).

export type LoadedData = {
  data: StoreData;
  version: number;
};

export type StoreBackend = {
  load: () => Promise<LoadedData>;
  save: (data: StoreData, expectedVersion: number) => Promise<boolean>;
};

const DEFAULT_DATA_FILE = "data/store.json";
const DATE_KEYS = new Set(["startAt", "endAt", "createdAt", "expiresAt", "usedAt"]);
const SEED_TEXT = JSON.stringify(seed);

export const REDIS_DATA_KEY = "bookademy:store";
export const REDIS_VERSION_KEY = "bookademy:version";

// Saves only if nobody else saved since our read (same version), then increases the version.
export const SAVE_IF_UNCHANGED_SCRIPT = `
local current = redis.call('GET', KEYS[2])
if (current or '0') ~= ARGV[2] then
  return 0
end
redis.call('SET', KEYS[1], ARGV[1])
redis.call('SET', KEYS[2], tostring(tonumber(ARGV[2]) + 1))
return 1
`;

function reviveDates(key: string, value: unknown): unknown {
  return DATE_KEYS.has(key) && typeof value === "string" ? new Date(value) : value;
}

// Data saved before the recurring reservations existed has no series table: it starts empty.
export function parseStoreData(text: string): StoreData {
  const data = JSON.parse(text, reviveDates) as StoreData;
  data.reservationSeries ??= [];
  data.nextIds.reservationSeries ??= 1;
  return data;
}

export function serializeStoreData(data: StoreData): string {
  return `${JSON.stringify(data, null, 2)}\n`;
}

export function getDataFilePath(): string {
  return path.resolve(/* turbopackIgnore: true */ process.env.DATA_FILE ?? DEFAULT_DATA_FILE);
}

function isMissingFile(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

async function saveText(file: string, text: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  const temporaryFile = `${file}.tmp`;
  await writeFile(temporaryFile, text, "utf8");
  await rename(temporaryFile, file);
}

export function createFileBackend(): StoreBackend {
  return {
    async load() {
      const file = getDataFilePath();
      try {
        return { data: parseStoreData(await readFile(/* turbopackIgnore: true */ file, "utf8")), version: 0 };
      } catch (error) {
        if (!isMissingFile(error)) {
          throw error;
        }
        await saveText(file, SEED_TEXT);
        return { data: parseStoreData(SEED_TEXT), version: 0 };
      }
    },
    async save(data) {
      await saveText(getDataFilePath(), serializeStoreData(data));
      return true;
    },
  };
}

export type RedisConfig = {
  url: string;
  token: string;
};

export function readRedisConfig(): RedisConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

export function createRedisBackend(config: RedisConfig): StoreBackend {
  const redis = new Redis({ url: config.url, token: config.token, automaticDeserialization: false });
  return {
    async load() {
      const [text, version] = await redis.mget<[string | null, string | null]>(REDIS_DATA_KEY, REDIS_VERSION_KEY);
      return { data: parseStoreData(text ?? SEED_TEXT), version: Number(version ?? "0") };
    },
    async save(data, expectedVersion) {
      const saved = await redis.eval(
        SAVE_IF_UNCHANGED_SCRIPT,
        [REDIS_DATA_KEY, REDIS_VERSION_KEY],
        [JSON.stringify(data), String(expectedVersion)],
      );
      return Number(saved) === 1;
    },
  };
}
