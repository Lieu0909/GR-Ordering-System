import assert from "node:assert/strict";
import test from "node:test";
import { createAuditLogService } from "../src/internal/service/auditLogService.js";

test("audit log service writes parameterized immutable rows", async () => {
  const calls = [];
  const db = {
    async query(sql, params) {
      calls.push({ sql, params });
      return {
        rows: [
          {
            id: 1,
            actor: params[0],
            action: params[1],
            entity_type: params[2],
            entity_id: params[3],
            created_at: "2026-12-28T00:00:00.000Z",
          },
        ],
      };
    },
  };

  const service = createAuditLogService(db);
  const row = await service.write({
    actor: "staff",
    action: "CREATE",
    entityType: "pre_order",
    entityId: "12",
    afterData: { receipt_id: "O100000-20261228" },
    ipAddress: "127.0.0.1",
    userAgent: "test",
  });

  assert.equal(row.action, "CREATE");
  assert.match(calls[0].sql, /INSERT INTO audit_logs/);
  assert.equal(calls[0].params[1], "CREATE");
  assert.equal(calls[0].params[2], "pre_order");
});
