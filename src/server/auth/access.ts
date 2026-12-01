import type { RoleId } from "@/domain/types";
import { getUserBySessionToken } from "./session";
import type { CurrentUser } from "./session";

export type AccessDecision =
  | { allowed: true; user: CurrentUser }
  | { allowed: false; redirectTo: "/login" | "/forbidden" };

export async function checkAccess(
  token: string | undefined,
  allowedRoles: RoleId[],
  now: Date,
): Promise<AccessDecision> {
  if (!token) {
    return { allowed: false, redirectTo: "/login" };
  }
  const user = await getUserBySessionToken(token, now);
  if (!user) {
    return { allowed: false, redirectTo: "/login" };
  }
  if (!allowedRoles.includes(user.roleId)) {
    return { allowed: false, redirectTo: "/forbidden" };
  }
  return { allowed: true, user };
}
