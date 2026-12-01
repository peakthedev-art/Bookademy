import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { RoleId } from "@/domain/types";
import { checkAccess } from "./access";
import { getUserBySessionToken, SESSION_COOKIE_NAME } from "./session";
import type { CurrentUser } from "./session";

export async function readSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = await readSessionToken();
  return token ? getUserBySessionToken(token, new Date()) : null;
}

export async function requireRole(...allowedRoles: RoleId[]): Promise<CurrentUser> {
  const decision = await checkAccess(await readSessionToken(), allowedRoles, new Date());
  if (!decision.allowed) {
    redirect(decision.redirectTo);
  }
  return decision.user;
}
