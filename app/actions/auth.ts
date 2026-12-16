"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import pool from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { isLockedOut, recordFailedLogin, clearFailedLogins } from "@/lib/rate-limit";

export type FormState = { error: string } | null;

export async function signUp(prevState: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { error: "Fill in every field." };
  }
  if (name.length > 60) {
    return { error: "Name must be 60 characters or less." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const approved = await pool.query("SELECT email FROM approved_members WHERE email = $1", [email]);
  if (approved.rows.length === 0) {
    return { error: "That email isn't on the club's member list." };
  }

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows.length > 0) {
    return { error: "That email already has an account. Log in instead." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    "INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id",
    [email, name, passwordHash]
  );

  await createSession(result.rows[0].id);
  redirect("/");
}

export async function logIn(prevState: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (isLockedOut(email)) {
    return { error: "Too many tries. Wait 15 minutes and try again." };
  }

  const result = await pool.query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    recordFailedLogin(email);
    return { error: "Wrong email or password." };
  }

  clearFailedLogins(email);
  await createSession(user.id);
  redirect("/");
}

export async function logOut() {
  await destroySession();
  redirect("/login");
}
