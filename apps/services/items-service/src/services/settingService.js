import { LANGUAGE, RECEIPT_ID_MODE, THEME } from "../../../utils-services/src/constants.js";
import { httpError, parseBoolean } from "../../../utils-services/src/http.js";
import * as settingModel from "../models/settingModel.js";
import { serializeSettings } from "../serialize.js";

const THEMES = Object.values(THEME);
const LANGUAGES = Object.values(LANGUAGE);
const RECEIPT_MODES = Object.values(RECEIPT_ID_MODE);

export function createSettingService(db, auditLogService) {
  return {
    async get(companyId) {
      const row = await settingModel.getSettings(db, companyId);
      if (!row) throw httpError(500, "Settings are not initialized");
      return serializeSettings(row);
    },

    async update(companyId, body, meta) {
      const current = await this.get(companyId);
      const next = {
        theme: body.theme === undefined ? current.theme : String(body.theme),
        language: body.language === undefined ? current.language : String(body.language),
        receipt_id_mode:
          body.receipt_id_mode === undefined ? current.receipt_id_mode : String(body.receipt_id_mode),
        self_payment_confirm:
          body.self_payment_confirm === undefined
            ? current.self_payment_confirm
            : parseBoolean(body.self_payment_confirm, current.self_payment_confirm),
      };
      if (!THEMES.includes(next.theme)) throw httpError(400, "Invalid theme");
      if (!LANGUAGES.includes(next.language)) throw httpError(400, "Invalid language");
      if (!RECEIPT_MODES.includes(next.receipt_id_mode)) throw httpError(400, "Invalid receipt ID mode");
      const saved = serializeSettings(await settingModel.updateSettings(db, companyId, next));
      await auditLogService.write({
        ...meta,
        action: "SETTING_CHANGE",
        entityType: "app_settings",
        entityId: String(companyId),
        beforeData: current,
        afterData: saved,
      });
      return saved;
    },
  };
}
