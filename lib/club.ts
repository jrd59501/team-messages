import pool from "./db";

export async function getClubName(): Promise<string> {
  const result = await pool.query("SELECT name FROM club_settings WHERE id = 1");
  return result.rows[0]?.name ?? "Team Messages";
}
