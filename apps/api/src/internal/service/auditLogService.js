export function createAuditLogService(db) {
  return {
    async write({
      actor = "system",
      action,
      entityType,
      entityId = null,
      beforeData = null,
      afterData = null,
      ipAddress = null,
      userAgent = null,
    }) {
      if (!action || !entityType) {
        throw new Error("Audit log requires action and entityType");
      }

      const result = await db.query(
        `INSERT INTO audit_logs (
           actor, action, entity_type, entity_id,
           before_data, after_data, ip_address, user_agent
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, actor, action, entity_type, entity_id, created_at`,
        [
          actor,
          action,
          entityType,
          entityId,
          beforeData,
          afterData,
          ipAddress,
          userAgent,
        ],
      );

      return result.rows[0];
    },
  };
}
