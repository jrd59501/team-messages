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

  // Replies point at a top-level message (one level deep only)
  const parentValue = formData.get("parentId");
  const parentId = parentValue ? Number(parentValue) : null;

  if (parentId) {
    const parent = await pool.query(
      "SELECT id FROM messages WHERE id = $1 AND parent_id IS NULL",
      [parentId]
    );
    if (parent.rows.length === 0) return { error: "That message no longer exists." };
  }

  await pool.query(
    "INSERT INTO messages (user_id, body, parent_id) VALUES ($1, $2, $3)",
    [user.id, body, parentId]
  );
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

export async function togglePin(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "coach") return;

  // Only top-level messages can be pinned
  const id = Number(formData.get("id"));
  await pool.query(
    "UPDATE messages SET pinned = NOT pinned WHERE id = $1 AND parent_id IS NULL",
    [id]
  );
  revalidatePath("/");
}
