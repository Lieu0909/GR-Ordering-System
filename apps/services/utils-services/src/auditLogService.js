import { readQuery } from "./db/readQuery.js";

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
      companyId = null,
      actorType = null,
    }) {
      if (!action || !entityType) {
        throw new Error("Audit log requires action and entityType");
      }

      const resolvedActorType =
        actorType ||
        (String(actor).startsWith("platform:")
          ? "PLATFORM"
          : String(actor).startsWith("employee:")
            ? "EMPLOYEE"
            : "SYSTEM");

      const result = await db.query(await readQuery("insert_audit_log.sql"), [
        actor,
        action,
        entityType,
        entityId,
        beforeData,
        afterData,
        ipAddress,
        userAgent,
        companyId,
        resolvedActorType,
      ]);

      return result.rows[0];
    },
  };
}
