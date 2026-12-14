import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StoreData, TableName } from "./records";

// All application data lives in one JSON file. Reads and writes go through a queue,
// so only one operation runs at a time: this replaces MySQL transactions and SELECT ... FOR UPDATE.

const DEFAULT_DATA_FILE = "data/store.json";
const SEED_FILE = "data/seed.json";
const DATE_KEYS = new Set(["startAt", "endAt", "createdAt", "expiresAt", "usedAt"]);

type StoreState = {
  data: StoreData | null;
  queue: Promise<unknown>;
};

const globalForStore = globalThis as typeof globalThis & { bookademyStore?: StoreState };

function getState(): StoreState {
  if (!globalForStore.bookademyStore) {
    globalForStore.bookademyStore = { data: null, queue: Promise.resolve() };
  }
  return globalForStore.bookademyStore;
}

export function getDataFilePath(): string {
  return path.resolve(/* turbopackIgnore: true */ process.env.DATA_FILE ?? DEFAULT_DATA_FILE);
}

function reviveDates(key: string, value: unknown): unknown {
  return DATE_KEYS.has(key) && typeof value === "string" ? new Date(value) : value;
}

export function parseStoreData(text: string): StoreData {
  return JSON.parse(text, reviveDates) as StoreData;
}

export function serializeStoreData(data: StoreData): string {
  return `${JSON.stringify(data, null, 2)}\n`;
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

async function loadData(state: StoreState): Promise<StoreData> {
  if (state.data) {
    return state.data;
  }
  const file = getDataFilePath();
  let text: string;
  try {
    text = await readFile(/* turbopackIgnore: true */ file, "utf8");
  } catch (error) {
    if (!isMissingFile(error)) {
      throw error;
    }
    text = await readFile(/* turbopackIgnore: true */ path.resolve(SEED_FILE), "utf8");
    await saveText(file, text);
  }
  state.data = parseStoreData(text);
  return state.data;
}

function runExclusive<T>(task: () => Promise<T>): Promise<T> {
  const state = getState();
  const run = state.queue.then(task, task);
  state.queue = run.catch(() => undefined);
  return run;
}

export function assertEventsAppendOnly(before: StoreData, after: StoreData): void {
  const changed =
    after.reservationEvents.length < before.reservationEvents.length ||
    before.reservationEvents.some(
      (event, index) => JSON.stringify(event) !== JSON.stringify(after.reservationEvents[index]),
    );
  if (changed) {
    throw new Error("reservation_events is append-only: existing events cannot be changed or deleted");
  }
}

export function readStore<T>(read: (data: Readonly<StoreData>) => T): Promise<T> {
  return runExclusive(async () => read(await loadData(getState())));
}

// The work runs on a copy: if it throws, nothing is saved (like a transaction rollback).
export function writeStore<T>(work: (data: StoreData) => T | Promise<T>): Promise<T> {
  return runExclusive(async () => {
    const state = getState();
    const current = await loadData(state);
    const draft = structuredClone(current);
    const result = await work(draft);
    assertEventsAppendOnly(current, draft);
    await saveText(getDataFilePath(), serializeStoreData(draft));
    state.data = draft;
    return result;
  });
}

export function takeNextId(data: StoreData, table: TableName): number {
  const id = data.nextIds[table];
  data.nextIds[table] = id + 1;
  return id;
}

export function forgetLoadedData(): void {
  getState().data = null;
}

// Text comparison that ignores case and accents, like the MySQL collation used before (utf8mb4_0900_ai_ci).
export function sameText(a: string, b: string): boolean {
  return a.localeCompare(b, "fr", { sensitivity: "base" }) === 0;
}
