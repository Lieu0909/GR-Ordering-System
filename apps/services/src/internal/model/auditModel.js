export async function listAuditLogs(db, { limit, offset }) {
  const count = await db.query(`SELECT COUNT(*)::INT AS total FROM audit_logs`);
  const rows = await db.query(
    `SELECT id, actor, action, entity_type, entity_id, before_data, after_data,
            ip_address, user_agent, created_at
     FROM audit_logs
     ORDER BY created_at DESC, id DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset],
  );
  return { total: count.rows[0].total, rows: rows.rows };
}
