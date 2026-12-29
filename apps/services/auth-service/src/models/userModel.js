import { readQuery } from "../queries.js";

export async function countUsers(db) {
  const result = await db.query(await readQuery("count_users.sql"));
  return result.rows[0].count;
}

export async function findUserByUsername(db, username) {
  const result = await db.query(await readQuery("select_user_by_username.sql"), [username]);
  return result.rows[0] ?? null;
}

export async function insertUser(db, row) {
  const result = await db.query(await readQuery("insert_user.sql"), [
    row.username,
    row.password_hash,
    row.display_name,
  ]);
  return result.rows[0];
}
