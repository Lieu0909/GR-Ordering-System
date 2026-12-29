import { readQuery } from "../db/readQuery.js";

export async function listAuditLogs(db, { companyId, limit, offset }) {
  const count = await db.query(await readQuery("count_audit_logs.sql"), [companyId]);
  const rows = await db.query(await readQuery("list_audit_logs.sql"), [companyId, limit, offset]);
  return { total: count.rows[0].total, rows: rows.rows };
}
