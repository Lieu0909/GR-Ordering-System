import { readQuery } from "../queries.js";

export async function nextCompanyCode(db) {
  const result = await db.query(await readQuery("next_company_code.sql"));
  return Number(result.rows[0].code);
}

export async function insertCompany(db, row) {
  const result = await db.query(await readQuery("insert_company.sql"), [
    row.code,
    row.name,
    row.logo,
    row.description,
    row.uen || "",
  ]);
  return result.rows[0];
}

export async function updateCompanyLogo(db, id, logo) {
  const result = await db.query(await readQuery("update_company_logo.sql"), [id, logo || ""]);
  return result.rows[0] ?? null;
}

export async function countSuperAdmins(db, companyId) {
  const result = await db.query(await readQuery("count_super_admins.sql"), [companyId]);
  return result.rows[0].count;
}

export async function updateCompany(db, id, row) {
  const result = await db.query(await readQuery("update_company.sql"), [
    id,
    row.name,
    row.logo,
    row.description,
    row.uen || "",
    row.status,
  ]);
  return result.rows[0] ?? null;
}

export async function markInactiveCompanies(db) {
  const result = await db.query(await readQuery("mark_inactive_companies.sql"));
  return result.rows;
}

export async function countCompanyStatuses(db) {
  const result = await db.query(await readQuery("count_company_statuses.sql"));
  return result.rows[0];
}

export async function countNewEmployees(db, weekStart, monthStart) {
  const result = await db.query(await readQuery("count_new_employees.sql"), [weekStart, monthStart]);
  return result.rows[0];
}

export async function listAllEmployees(db, companyId = null) {
  const result = await db.query(await readQuery("list_all_employees.sql"), [companyId]);
  return result.rows;
}

export async function updatePlatformEmployee(db, id, row) {
  const result = await db.query(await readQuery("update_platform_employee.sql"), [
    id,
    row.name,
    row.profile_pic,
    row.group_id,
    row.status,
    Boolean(row.is_demo),
  ]);
  return result.rows[0] ?? null;
}

export async function resetEmployeePassword(db, id, passwordHash) {
  const result = await db.query(await readQuery("reset_employee_password.sql"), [id, passwordHash]);
  return result.rows[0] ?? null;
}

export async function deleteEmployeeSessions(db, employeePk) {
  await db.query(await readQuery("delete_employee_sessions.sql"), [employeePk]);
}

export async function recordEmployeeLogin(db, id) {
  await db.query(await readQuery("record_employee_login.sql"), [id]);
}

export async function listCompanies(db) {
  const result = await db.query(await readQuery("list_companies.sql"));
  return result.rows;
}

export async function getCompanyByCode(db, code) {
  const result = await db.query(await readQuery("get_company_by_code.sql"), [code]);
  return result.rows[0] ?? null;
}

export async function getCompanyById(db, id) {
  const result = await db.query(await readQuery("get_company_by_id.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function insertCompanyGroup(db, companyId, code, name) {
  const result = await db.query(await readQuery("insert_company_group.sql"), [companyId, code, name]);
  return result.rows[0];
}

export async function insertGroupPermission(db, groupId, permission) {
  await db.query(await readQuery("insert_group_permission.sql"), [groupId, permission]);
}

export async function listCompanyGroups(db, companyId) {
  const result = await db.query(await readQuery("list_company_groups.sql"), [companyId]);
  return result.rows;
}

export async function getGroupByCode(db, companyId, code) {
  const result = await db.query(await readQuery("get_group_by_code.sql"), [companyId, code]);
  return result.rows[0] ?? null;
}

export async function listGroupPermissions(db, groupId) {
  const result = await db.query(await readQuery("list_group_permissions.sql"), [groupId]);
  return result.rows.map((row) => row.permission);
}

export async function grantGroupPermission(db, groupId, permission) {
  await db.query(await readQuery("grant_group_permission.sql"), [groupId, permission]);
}

export async function revokeGroupPermission(db, groupId, permission) {
  await db.query(await readQuery("revoke_group_permission.sql"), [groupId, permission]);
}

export async function lockCompany(db, companyId) {
  const result = await db.query(await readQuery("lock_company.sql"), [companyId]);
  return result.rows[0] ?? null;
}

export async function nextEmployeeId(db, companyId) {
  const result = await db.query(await readQuery("next_employee_id.sql"), [companyId]);
  return Number(result.rows[0].employee_id);
}

export async function insertEmployee(db, row) {
  const result = await db.query(await readQuery("insert_employee.sql"), [
    row.company_id,
    row.employee_id,
    row.name,
    row.profile_pic,
    row.group_id,
    row.status,
    row.password_hash,
    row.must_change_password,
  ]);
  return result.rows[0];
}

export async function findEmployeeLogin(db, employeeId) {
  const result = await db.query(await readQuery("select_employee_login.sql"), [employeeId]);
  return result.rows;
}

export async function findEmployeeByPk(db, id) {
  const result = await db.query(await readQuery("select_employee_by_pk.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function listEmployees(db, companyId) {
  const result = await db.query(await readQuery("list_employees.sql"), [companyId]);
  return result.rows;
}

export async function updateEmployee(db, id, companyId, row) {
  const result = await db.query(await readQuery("update_employee.sql"), [
    id,
    companyId,
    row.name,
    row.profile_pic,
    row.group_id,
    row.status,
  ]);
  return result.rows[0] ?? null;
}

export async function updateEmployeeProfile(db, id, companyId, row) {
  const result = await db.query(await readQuery("update_employee_profile.sql"), [
    id,
    companyId,
    row.name,
    row.profile_pic,
  ]);
  return result.rows[0] ?? null;
}

export async function updateEmployeePassword(db, id, companyId, passwordHash) {
  const result = await db.query(await readQuery("update_employee_password.sql"), [id, companyId, passwordHash]);
  return result.rows[0] ?? null;
}

export async function updateEmployeeIsDemo(db, id, companyId, isDemo) {
  const result = await db.query(await readQuery("update_employee_is_demo.sql"), [id, companyId, Boolean(isDemo)]);
  return result.rows[0] ?? null;
}

export async function recordEmployeeLoginFailure(db, id, maxFailures, lockMinutes) {
  const result = await db.query(await readQuery("record_employee_login_failure.sql"), [
    id,
    maxFailures,
    String(lockMinutes),
  ]);
  return result.rows[0] ?? null;
}

export async function resetEmployeeLoginFailures(db, id) {
  await db.query(await readQuery("reset_employee_login_failures.sql"), [id]);
}

export async function countCompanyEmployees(db, companyId) {
  const result = await db.query(await readQuery("count_company_employees.sql"), [companyId]);
  return result.rows[0].count;
}

export async function insertSession(db, row) {
  const result = await db.query(await readQuery("insert_session.sql"), [
    row.token_hash,
    row.actor_type,
    row.employee_pk,
    row.platform_admin_id,
    row.company_id,
    String(row.ttl_seconds),
  ]);
  return result.rows[0];
}

export async function findSession(db, tokenHash) {
  const result = await db.query(await readQuery("select_session.sql"), [tokenHash]);
  return result.rows[0] ?? null;
}

export async function deleteSession(db, tokenHash) {
  await db.query(await readQuery("delete_session.sql"), [tokenHash]);
}

export async function insertLoginAttempt(db, row) {
  await db.query(await readQuery("insert_login_attempt.sql"), [
    row.actor_type,
    row.identifier,
    row.ip_address,
    row.succeeded,
  ]);
}

export async function countRecentLoginAttempts(db, ipAddress, windowMinutes) {
  const result = await db.query(await readQuery("count_recent_login_attempts.sql"), [
    ipAddress,
    String(windowMinutes),
  ]);
  return result.rows[0].count;
}

export async function findPlatformAdmin(db, username) {
  const result = await db.query(await readQuery("select_platform_admin.sql"), [username]);
  return result.rows[0] ?? null;
}

export async function findPlatformAdminById(db, id) {
  const result = await db.query(await readQuery("select_platform_admin_by_id.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function upsertPlatformAdmin(db, row) {
  const result = await db.query(await readQuery("upsert_platform_admin.sql"), [
    row.username,
    row.password_hash,
    row.display_name,
  ]);
  return result.rows[0];
}

export async function recordPlatformLoginFailure(db, id, maxFailures, lockMinutes) {
  const result = await db.query(await readQuery("record_platform_login_failure.sql"), [
    id,
    maxFailures,
    String(lockMinutes),
  ]);
  return result.rows[0] ?? null;
}

export async function resetPlatformLoginFailures(db, id) {
  await db.query(await readQuery("reset_platform_login_failures.sql"), [id]);
}

export async function insertCompanySettings(db, companyId) {
  await db.query(await readQuery("insert_company_settings.sql"), [companyId]);
}

export async function insertCompanyReceiptSequence(db, companyId) {
  await db.query(await readQuery("insert_company_receipt_sequence.sql"), [companyId]);
}
