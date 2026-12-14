import { createFileBackend, createRedisBackend, readRedisConfig } from "./backends";
import type { StoreBackend } from "./backends";
import type { StoreData, TableName } from "./records";

export { getDataFilePath, parseStoreData, serializeStoreData } from "./backends";

// All application data is one JSON document, kept in a file or in Upstash Redis (see backends.ts).
// Inside one server, operations go through a queue and run one at a time: this replaces MySQL
// transactions and SELECT ... FOR UPDATE. Between servers (several Vercel instances), a save only
// succeeds if nobody saved since our read; otherwise the work is done again on fresh data.

const MAX_ATTEMPTS = 5;

type StoreState = {
  queue: Promise<unknown>;
  backend: StoreBackend | null;
};

const globalForStore = globalThis as typeof globalThis & { bookademyStore?: StoreState };

function getState(): StoreState {
  if (!globalForStore.bookademyStore) {
    globalForStore.bookademyStore = { queue: Promise.resolve(), backend: null };
  }
  return globalForStore.bookademyStore;
}

function getBackend(): StoreBackend {
  const state = getState();
  if (!state.backend) {
    const redisConfig = readRedisConfig();
    state.backend = redisConfig ? createRedisBackend(redisConfig) : createFileBackend();
  }
  return state.backend;
}

export function useStoreBackend(backend: StoreBackend | null): void {
  getState().backend = backend;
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
  return runExclusive(async () => read((await getBackend().load()).data));
}

// The work runs on a copy: if it throws, nothing is saved (like a transaction rollback).
export function writeStore<T>(work: (data: StoreData) => T | Promise<T>): Promise<T> {
  return runExclusive(async () => {
    const backend = getBackend();
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const { data: current, version } = await backend.load();
      const draft = structuredClone(current);
      const result = await work(draft);
      assertEventsAppendOnly(current, draft);
      if (await backend.save(draft, version)) {
        return result;
      }
    }
    throw new Error("The data was changed by another server too many times in a row, please try again");
  });
}

export function takeNextId(data: StoreData, table: TableName): number {
  const id = data.nextIds[table];
  data.nextIds[table] = id + 1;
  return id;
}

// Text comparison that ignores case and accents, like the MySQL collation used before (utf8mb4_0900_ai_ci).
export function sameText(a: string, b: string): boolean {
  return a.localeCompare(b, "fr", { sensitivity: "base" }) === 0;
}
