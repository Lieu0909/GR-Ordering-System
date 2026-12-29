import { asIso } from "../http.js";
import { clampPage, clampPageSize, pageOffset } from "../pagination.js";
import * as auditModel from "./auditModel.js";

export function createAuditController(db) {
  return {
    async list(req, res) {
      const page = clampPage(req.query.page);
      const pageSize = clampPageSize(req.query.page_size);
      const result = await auditModel.listAuditLogs(db, {
        companyId: req.auth.companyId,
        limit: pageSize,
        offset: pageOffset(page, pageSize),
      });
      res.json({
        page,
        page_size: pageSize,
        total: result.total,
        rows: result.rows.map((row) => ({
          ...row,
          id: String(row.id),
          created_at: asIso(row.created_at),
        })),
      });
    },
  };
}
