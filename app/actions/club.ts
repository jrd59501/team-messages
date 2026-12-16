"use server";

import { revalidatePath } from "next/cache";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { hasBadWords } from "@/lib/profanity";

export type ClubState = { error: string | null; saved?: boolean } | null;

export async function updateClubName(prev: ClubState, formData: FormData): Promise<ClubState> {
  const user = await getCurrentUser();
  if (!user || user.role !== "coach") {
    return { error: "Only coaches can change the club name." };
  }

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name can't be empty." };
  if (name.length > 60) return { error: "Keep it under 60 characters." };
  if (hasBadWords(name)) return { error: "That name has language that isn't allowed here." };

  await pool.query("UPDATE club_settings SET name = $1 WHERE id = 1", [name]);
  revalidatePath("/", "layout");
  return { error: null, saved: true };
}
