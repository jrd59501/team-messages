"use server";

import { revalidatePath } from "next/cache";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { hasBadWords } from "@/lib/profanity";

export type MessageState = { error: string | null } | null;

const MAX_LENGTH = 2000;

function checkBody(body: string) {
  if (!body) return "Message can't be empty.";
  if (body.length > MAX_LENGTH) return `Keep it under ${MAX_LENGTH} characters.`;
  if (hasBadWords(body)) return "That message has language that isn't allowed here.";
  return null;
}

export async function postMessage(prev: MessageState, formData: FormData): Promise<MessageState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You need to log in." };

  const body = String(formData.get("body") ?? "").trim();
  const error = checkBody(body);
  if (error) return { error };

  await pool.query("INSERT INTO messages (user_id, body) VALUES ($1, $2)", [user.id, body]);
  revalidatePath("/");
  return { error: null };
}

export async function updateMessage(prev: MessageState, formData: FormData): Promise<MessageState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You need to log in." };

  const id = Number(formData.get("id"));
  const body = String(formData.get("body") ?? "").trim();
  const error = checkBody(body);
  if (error) return { error };

  const result = await pool.query(
    "UPDATE messages SET body = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3",
    [body, id, user.id]
  );
  if (result.rowCount === 0) return { error: "You can only edit your own messages." };

  revalidatePath("/");
  return { error: null };
}

export async function deleteMessage(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = Number(formData.get("id"));
  await pool.query("DELETE FROM messages WHERE id = $1 AND user_id = $2", [id, user.id]);
  revalidatePath("/");
}
