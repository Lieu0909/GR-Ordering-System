import { readQuery } from "../queries.js";

export async function insertEnquiry(db, row) {
  const result = await db.query(await readQuery("insert_enquiry.sql"), [
    row.name,
    row.phone,
    row.remarks,
    row.ip_address,
    row.user_agent,
    row.company_id,
    row.employee_pk,
    Boolean(row.emailed),
  ]);
  return result.rows[0];
}

export async function countRecentEnquiriesByIp(db, ipAddress, windowMinutes) {
  const result = await db.query(await readQuery("count_recent_enquiries_by_ip.sql"), [
    ipAddress,
    String(windowMinutes),
  ]);
  return result.rows[0].count;
}

export async function markEnquiryEmailed(db, id) {
  const result = await db.query(await readQuery("mark_enquiry_emailed.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function findEnquiry(db, id) {
  const result = await db.query(await readQuery("select_enquiry.sql"), [id]);
  return result.rows[0] ?? null;
}
