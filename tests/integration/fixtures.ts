import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import type { RoleId } from "@/domain/types";
import type { StoreData } from "@/server/store/records";
import { readStore, takeNextId, writeStore } from "@/server/store/store";

export const TEST_PASSWORD = "Test-password-123";

export type TestUser = {
  id: number;
  email: string;
};

export type Row = Record<string, unknown>;

export async function createUser(roleId: RoleId): Promise<TestUser> {
  const email = `user-${randomUUID()}@test.local`;
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);
  const id = await writeStore((data) => {
    const userId = takeNextId(data, "users");
    data.users.push({ id: userId, name: "Test", surname: "User", role: roleId, password: passwordHash, email });
    return userId;
  });
  return { id, email };
}

export async function changeRole(userId: number, roleId: RoleId): Promise<void> {
  await writeStore((data) => {
    const user = data.users.find((item) => item.id === userId);
    if (user) {
      user.role = roleId;
    }
  });
}

export type TestResourceOptions = {
  type?: "room" | "equipment";
  isLab?: boolean;
  requiresValidation?: boolean;
  isActive?: boolean;
};

export async function createResource(options: TestResourceOptions = {}): Promise<number> {
  return writeStore((data) => {
    const resourceId = takeNextId(data, "resources");
    data.resources.push({
      id: resourceId,
      name: `Resource ${randomUUID()}`,
      type: options.type ?? "room",
      isLab: options.isLab ?? false,
      requiresValidation: options.requiresValidation ?? false,
      isActive: options.isActive ?? true,
      createdAt: new Date(),
    });
    return resourceId;
  });
}

export async function renameResource(resourceId: number, name: string): Promise<void> {
  await writeStore((data) => {
    const resource = data.resources.find((item) => item.id === resourceId);
    if (resource) {
      resource.name = name;
    }
  });
}

export async function readData(): Promise<StoreData> {
  return readStore((data) => structuredClone(data) as StoreData);
}

// The helpers below return rows with the column names of the former MySQL tables,
// so the assertions of the tests did not have to change.

export async function userRow(userId: number): Promise<Row | undefined> {
  const user = (await readData()).users.find((item) => item.id === userId);
  return user ? { id: user.id, role: user.role, email: user.email } : undefined;
}

export async function resourceRow(resourceId: number): Promise<Row | undefined> {
  const resource = (await readData()).resources.find((item) => item.id === resourceId);
  return resource ? { id: resource.id, is_active: Number(resource.isActive) } : undefined;
}

export async function reservationRows(filter: { userId?: number; resourceId?: number }): Promise<Row[]> {
  return (await readData()).reservations
    .filter(
      (item) =>
        (filter.userId === undefined || item.userId === filter.userId) &&
        (filter.resourceId === undefined || item.resourceId === filter.resourceId),
    )
    .sort((a, b) => a.id - b.id)
    .map((item) => ({ id: item.id, status: item.status }));
}

export async function eventRows(filter: { reservationId?: number; reservationUserId?: number }): Promise<Row[]> {
  const data = await readData();
  return data.reservationEvents
    .filter((event) => {
      const reservation = data.reservations.find((item) => item.id === event.reservationId);
      return (
        (filter.reservationId === undefined || event.reservationId === filter.reservationId) &&
        (filter.reservationUserId === undefined || reservation?.userId === filter.reservationUserId)
      );
    })
    .sort((a, b) => a.id - b.id)
    .map((event) => ({
      actor_id: event.actorId,
      action: event.action,
      old_status: event.oldStatus,
      new_status: event.newStatus,
    }));
}

export async function sessionRows(userId: number): Promise<Row[]> {
  return (await readData()).sessions
    .filter((session) => session.userId === userId)
    .map((session) => ({ id: session.id, token_hash: session.tokenHash, expires_at: session.expiresAt }));
}

export async function resetTokenRows(userId: number): Promise<Row[]> {
  return (await readData()).passwordResetTokens
    .filter((token) => token.userId === userId)
    .sort((a, b) => a.id - b.id)
    .map((token) => ({ token_hash: token.tokenHash, expires_at: token.expiresAt, used_at: token.usedAt }));
}
