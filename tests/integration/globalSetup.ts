import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StoreData } from "@/server/store/records";
import { serializeStoreData } from "@/server/store/store";
import { TEST_DATA_FILE } from "./testEnv";

const EMPTY_STORE: StoreData = {
  nextIds: {
    users: 1,
    resources: 1,
    reservations: 1,
    reservationSeries: 1,
    reservationEvents: 1,
    sessions: 1,
    passwordResetTokens: 1,
  },
  roles: [
    { id: 1, name: "Étudiant" },
    { id: 2, name: "Enseignant" },
    { id: 3, name: "Gestionnaire" },
  ],
  users: [],
  resources: [],
  reservations: [],
  reservationSeries: [],
  reservationEvents: [],
  sessions: [],
  passwordResetTokens: [],
};

export default async function setup(): Promise<void> {
  await mkdir(path.dirname(TEST_DATA_FILE), { recursive: true });
  await writeFile(TEST_DATA_FILE, serializeStoreData(EMPTY_STORE), "utf8");
}
