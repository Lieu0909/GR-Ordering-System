import { clampPage, clampPageSize, pageOffset } from "../../shared/pagination.js";
import { asIso } from "../../shared/http.js";
import * as auditModel from "../model/auditModel.js";

export function createAuditController(db) {
  return {
    async list(req, res) {
      const page = clampPage(req.query.page);
      const pageSize = clampPageSize(req.query.page_size);
      const result = await auditModel.listAuditLogs(db, {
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
