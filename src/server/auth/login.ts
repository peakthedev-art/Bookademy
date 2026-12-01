import bcrypt from "bcrypt";
import type { RowDataPacket } from "mysql2/promise";
import type { RoleId } from "@/domain/types";
import { getPool } from "@/server/db";
import { toRoleId } from "./roles";
import { createSession } from "./session";

export const INVALID_CREDENTIALS_MESSAGE = "E-mail ou mot de passe incorrect.";
export const MISSING_CREDENTIALS_MESSAGE = "Veuillez saisir votre e-mail et votre mot de passe.";

const MAX_EMAIL_LENGTH = 255;
const MAX_PASSWORD_LENGTH = 72;
const DUMMY_PASSWORD_HASH = "$2b$12$tW0qfb3iLQhACni0/tsYguNKzGfjXOSx9bA3uR67e.wjiORhilAcu";

export type LoginResult =
  | { ok: true; token: string; expiresAt: Date; roleId: RoleId }
  | { ok: false; message: string };

type LoginUserRow = RowDataPacket & {
  id: number;
  password: string;
  role: number;
};

async function findUserByEmail(email: string): Promise<LoginUserRow | null> {
  const [rows] = await getPool().execute<LoginUserRow[]>(
    "SELECT id, password, role FROM users WHERE email = ?",
    [email],
  );
  return rows[0] ?? null;
}

export async function authenticate(email: string, password: string, now: Date): Promise<LoginResult> {
  const cleanEmail = email.trim();
  if (cleanEmail === "" || password === "") {
    return { ok: false, message: MISSING_CREDENTIALS_MESSAGE };
  }
  if (cleanEmail.length > MAX_EMAIL_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, message: INVALID_CREDENTIALS_MESSAGE };
  }

  const user = await findUserByEmail(cleanEmail);
  const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_PASSWORD_HASH);
  if (!user || !passwordMatches) {
    return { ok: false, message: INVALID_CREDENTIALS_MESSAGE };
  }

  const session = await createSession(user.id, now);
  return { ok: true, token: session.token, expiresAt: session.expiresAt, roleId: toRoleId(user.role) };
}
