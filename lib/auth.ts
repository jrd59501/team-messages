import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import pool from "./db";

const COOKIE_NAME = "session";
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: "coach" | "parent";
};

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + THIRTY_DAYS);

  await pool.query(
    "INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)",
    [token, userId, expiresAt]
  );

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const result = await pool.query(
    `SELECT users.id, users.name, users.email, approved_members.role
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     JOIN approved_members ON approved_members.email = users.email
     WHERE sessions.id = $1 AND sessions.expires_at > NOW()`,
    [token]
  );

  return result.rows[0] ?? null;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (token) {
    await pool.query("DELETE FROM sessions WHERE id = $1", [token]);
  }
  cookieStore.delete(COOKIE_NAME);
}
