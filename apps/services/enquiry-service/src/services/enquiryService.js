import { httpError, optionalText, requiredText } from "../../../utils-services/src/http.js";
import { createEnquiryMailer } from "../mailer.js";
import * as enquiryModel from "../models/enquiryModel.js";

export const ENQUIRY_RATE_MAX = 5;
export const ENQUIRY_RATE_WINDOW_MINUTES = 15;
const NAME_MAX = 80;
const PHONE_MAX = 32;
const REMARKS_MAX = 2000;
const PHONE_PATTERN = /^[+0-9][0-9\s().-]{5,30}$/;

function serializeEnquiry(row) {
  return {
    id: String(row.id),
    name: row.name,
    phone: row.phone,
    remarks: row.remarks || "",
    emailed: Boolean(row.emailed),
    created_at: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

function validateEnquiry(body) {
  const name = requiredText(body.name, "name");
  const phone = requiredText(body.phone, "phone");
  const remarks = optionalText(body.remarks);
  if (name.length > NAME_MAX) throw httpError(400, "name is too long");
  if (phone.length > PHONE_MAX || !PHONE_PATTERN.test(phone)) {
    throw httpError(400, "Enter a valid phone number");
  }
  if (remarks.length > REMARKS_MAX) throw httpError(400, "remarks is too long");
  return { name, phone, remarks };
}

export function createEnquiryService(db, settings, mailer = createEnquiryMailer(settings)) {
  return {
    async create(body, meta, auth) {
      const enquiry = validateEnquiry(body ?? {});
      if (meta.ipAddress) {
        const recent = await enquiryModel.countRecentEnquiriesByIp(
          db,
          meta.ipAddress,
          ENQUIRY_RATE_WINDOW_MINUTES,
        );
        if (recent >= ENQUIRY_RATE_MAX) {
          throw httpError(429, "Too many enquiries. Try again later.");
        }
      }

      const saved = await enquiryModel.insertEnquiry(db, {
        ...enquiry,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        company_id: auth?.companyId || null,
        employee_pk: auth?.employeePk || null,
        emailed: false,
      });

      let emailed = false;
      if (mailer.isConfigured()) {
        try {
          const result = await mailer.sendEnquiry(enquiry);
          emailed = Boolean(result?.sent);
          if (emailed) {
            await enquiryModel.markEnquiryEmailed(db, saved.id);
          }
        } catch (error) {
          console.error("Failed to email GDigital enquiry", error);
        }
      }

      return serializeEnquiry({ ...saved, emailed });
    },
  };
}
