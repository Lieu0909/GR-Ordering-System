import { hashPassword, verifyPassword } from "../auth.js";
import {
  clearPlatformSessionCookie,
  clearShopSessionCookie,
  createSessionToken,
  generateTemporaryPassword,
  hashSessionToken,
  parseCookies,
  platformSessionCookie,
  shopSessionCookie,
} from "../cookies.js";
import * as authModel from "../models/authModel.js";
import {
  ALL_PERMISSIONS,
  COMPANY_CODE_STEP,
  FIRST_COMPANY_CODE,
  GROUP_CODES,
  GROUP_SEED,
  LOGIN_LOCK_MINUTES,
  LOGIN_MAX_FAILURES,
  LOGIN_RATE_MAX_ATTEMPTS,
  LOGIN_RATE_WINDOW_MINUTES,
  PERMISSIONS,
  PLATFORM_SESSION_COOKIE,
  SESSION_COOKIE,
  SESSION_EXPIRED_CODE,
  SESSION_EXPIRED_MESSAGE,
  SESSION_TTL_SECONDS,
} from "../permissions.js";
import { withTransaction } from "../../../utils-services/src/db/transaction.js";
import { httpError, optionalText, parseId, requiredText } from "../../../utils-services/src/http.js";
import { optionalImage } from "../image.js";
import {
  assertEmployeeCap,
  EMPLOYEE_ID_BLOCK_SIZE,
  EMPLOYEE_LIMIT_MESSAGE,
  EMPLOYEE_LIMIT_REACHED,
  MAX_EMPLOYEES_PER_COMPANY,
  SHOP_TIMEZONE,
} from "../../../utils-services/src/constants.js";

function isLocked(lockedUntil) {
  return lockedUntil && new Date(lockedUntil).getTime() > Date.now();
}

function cookieOptions(settings, now = Date.now()) {
  return { secure: Boolean(settings.cookieSecure), now };
}

function clockNow(settings) {
  return typeof settings?.now === "function" ? settings.now() : Date.now();
}

function sessionExpiredError() {
  return httpError(401, SESSION_EXPIRED_MESSAGE, SESSION_EXPIRED_CODE);
}

function sessionExpiresAt(now) {
  return new Date(now + SESSION_TTL_SECONDS * 1000);
}

function isSessionExpired(session, now) {
  return !session?.expires_at || new Date(session.expires_at).getTime() <= now;
}

function serializeCompany(row) {
  return {
    id: String(row.id),
    code: Number(row.code),
    name: row.name,
    logo: row.logo || "",
    description: row.description || "",
    uen: row.uen || "",
    status: row.status,
  };
}

const COMPANY_STATUSES = ["ACTIVE", "INACTIVE", "SUSPENDED"];
const EMPLOYEE_STATUSES = ["INVITED", "ACTIVE", "INACTIVE", "SUSPENDED"];
const GROUP_RANK = Object.freeze({
  SUPER_ADMIN: 4,
  ADMIN: 3,
  MANAGER: 2,
  STAFF: 1,
});

function assertCanAssignGroup(actorGroup, targetGroup) {
  const actorRank = GROUP_RANK[actorGroup] || 0;
  const targetRank = GROUP_RANK[targetGroup] || 0;
  if (!actorRank || !targetRank || targetRank > actorRank) {
    throw httpError(403, "You cannot assign a role above your own");
  }
}

function canEmployeeSignIn(employee) {
  return employee && employee.company_status === "ACTIVE" && ["INVITED", "ACTIVE"].includes(employee.status);
}

function zonedDateParts(date = new Date(), timeZone = SHOP_TIMEZONE) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return parts;
}

function startOfShopWeek(date = new Date()) {
  const parts = zonedDateParts(date);
  const weekday = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[parts.weekday] ?? 0;
  const local = new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00+08:00`);
  local.setUTCDate(local.getUTCDate() - weekday);
  return local.toISOString();
}

function startOfShopMonth(date = new Date()) {
  const parts = zonedDateParts(date);
  return new Date(`${parts.year}-${parts.month}-01T00:00:00+08:00`).toISOString();
}

function serializeEmployee(row, permissions = []) {
  return {
    id: String(row.id),
    company_id: String(row.company_id),
    employee_id: Number(row.employee_id),
    name: row.name,
    profile_pic: row.profile_pic || "",
    group_code: row.group_code,
    status: row.status,
    must_change_password: Boolean(row.must_change_password),
    is_demo: Boolean(row.is_demo),
    last_login_at: row.last_login_at || null,
    company_code: row.company_code == null ? undefined : Number(row.company_code),
    company_name: row.company_name,
    company_status: row.company_status,
    permissions,
  };
}

function rejectCompanyDemoFlag(body) {
  if (body && Object.prototype.hasOwnProperty.call(body, "is_demo")) {
    throw httpError(403, "Only the platform admin can set is_demo");
  }
  if (body && Object.prototype.hasOwnProperty.call(body, "isDemo")) {
    throw httpError(403, "Only the platform admin can set is_demo");
  }
}

async function permissionsForEmployee(db, employee) {
  if (employee.group_code === GROUP_CODES.SUPER_ADMIN) {
    return [...ALL_PERMISSIONS];
  }
  return authModel.listGroupPermissions(db, employee.group_id);
}

async function assertLoginRate(db, ipAddress) {
  if (!ipAddress) return;
  const count = await authModel.countRecentLoginAttempts(db, ipAddress, LOGIN_RATE_WINDOW_MINUTES);
  if (count >= LOGIN_RATE_MAX_ATTEMPTS) {
    throw httpError(429, "Too many login attempts. Try again later.");
  }
}

async function seedCompanyGroups(db, companyId) {
  const groups = {};
  for (const seed of GROUP_SEED) {
    const group = await authModel.insertCompanyGroup(db, companyId, seed.code, seed.name);
    for (const permission of seed.permissions) {
      await authModel.insertGroupPermission(db, group.id, permission);
    }
    groups[seed.code] = group;
  }
  return groups;
}

async function createInvitedEmployee(db, { companyId, employeeId, name, profilePic, groupId }) {
  const temporaryPassword = generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);
  const employee = await authModel.insertEmployee(db, {
    company_id: companyId,
    employee_id: employeeId,
    name,
    profile_pic: profilePic || "",
    group_id: groupId,
    status: "INVITED",
    password_hash: passwordHash,
    must_change_password: true,
  });
  return { employee, temporaryPassword };
}

function employeeLimitError() {
  return httpError(409, EMPLOYEE_LIMIT_MESSAGE, EMPLOYEE_LIMIT_REACHED);
}

function rejectEmployeeIdChange(body) {
  if (body && Object.prototype.hasOwnProperty.call(body, "employee_id")) {
    throw httpError(400, "Employee ID cannot be set or changed");
  }
}

function assertEmployeeIdInBlock(employeeId, companyCode) {
  const id = Number(employeeId);
  const code = Number(companyCode);
  if (!Number.isInteger(id) || id < code + 1 || id > code + EMPLOYEE_ID_BLOCK_SIZE - 1) {
    throw httpError(400, "Employee ID is outside this company's ID block");
  }
}

export function createAuthService(db, settings, auditLogService) {
  const employeeCap = assertEmployeeCap(settings?.maxEmployeesPerCompany ?? MAX_EMPLOYEES_PER_COMPANY);

  async function allocateEmployeeId(client, companyId) {
    const company = await authModel.lockCompany(client, companyId);
    if (!company) throw httpError(404, "Company not found");
    const companyCode = Number(company.code);
    if (companyCode < 1000 || companyCode % 1000 !== 0) {
      throw httpError(500, "Unable to allocate employee ID");
    }
    const count = await authModel.countCompanyEmployees(client, companyId);
    if (count >= employeeCap) throw employeeLimitError();
    const employeeId = await authModel.nextEmployeeId(client, companyId);
    if (employeeId > companyCode + EMPLOYEE_ID_BLOCK_SIZE - 1) throw employeeLimitError();
    assertEmployeeIdInBlock(employeeId, companyCode);
    return { company, employeeId };
  }

  async function insertAllocatedEmployee(client, row) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const allocated = await allocateEmployeeId(client, row.companyId);
      await client.query("SAVEPOINT employee_id_alloc");
      try {
        const created = await createInvitedEmployee(client, {
          ...row,
          employeeId: allocated.employeeId,
        });
        await client.query("RELEASE SAVEPOINT employee_id_alloc");
        return { ...created, employeeId: allocated.employeeId, company: allocated.company };
      } catch (error) {
        await client.query("ROLLBACK TO SAVEPOINT employee_id_alloc");
        if (error?.code !== "23505" || attempt === 2) throw error;
      }
    }
    throw httpError(409, "Unable to allocate employee ID");
  }
  async function audit(meta, action, entityType, entityId, afterData, companyId = null) {
    if (!auditLogService) return;
    await auditLogService.write({
      ...meta,
      action,
      entityType,
      entityId: entityId == null ? null : String(entityId),
      afterData,
      companyId,
    });
  }

  return {
    hashPassword,
    verifyPassword,

    async ensurePlatformAdmin() {
      if (!settings.platformAdminUsername || !settings.platformAdminPassword) {
        return null;
      }
      const passwordHash = await hashPassword(settings.platformAdminPassword);
      return authModel.upsertPlatformAdmin(db, {
        username: settings.platformAdminUsername,
        password_hash: passwordHash,
        display_name: settings.platformAdminDisplayName || "Platform Admin",
      });
    },

    async resolveShopSession(req) {
      const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
      if (!token) return null;
      const session = await authModel.findSession(db, hashSessionToken(token));
      if (!session || session.actor_type !== "EMPLOYEE") return null;
      if (isSessionExpired(session, clockNow(settings))) {
        await authModel.deleteSession(db, hashSessionToken(token));
        throw sessionExpiredError();
      }
      const employee = await authModel.findEmployeeByPk(db, session.employee_pk);
      if (!canEmployeeSignIn(employee)) {
        return null;
      }
      const permissions = await permissionsForEmployee(db, employee);
      return {
        type: "EMPLOYEE",
        actor: `employee:${employee.company_code}:${employee.employee_id}`,
        companyId: String(employee.company_id),
        companyCode: Number(employee.company_code),
        companyName: employee.company_name,
        employeePk: String(employee.id),
        employeeId: Number(employee.employee_id),
        name: employee.name,
        profilePic: employee.profile_pic || "",
        groupCode: employee.group_code,
        status: employee.status,
        mustChangePassword: Boolean(employee.must_change_password),
        isDemo: Boolean(employee.is_demo),
        permissions,
        sessionToken: token,
      };
    },

    async resolvePlatformSession(req) {
      const token = parseCookies(req.headers.cookie)[PLATFORM_SESSION_COOKIE];
      if (!token) return null;
      const session = await authModel.findSession(db, hashSessionToken(token));
      if (!session || session.actor_type !== "PLATFORM") return null;
      if (isSessionExpired(session, clockNow(settings))) {
        await authModel.deleteSession(db, hashSessionToken(token));
        throw sessionExpiredError();
      }
      const admin = await authModel.findPlatformAdminById(db, session.platform_admin_id);
      if (!admin || !admin.is_active) return null;
      return {
        type: "PLATFORM",
        actor: `platform:${admin.username}`,
        platformAdminId: String(admin.id),
        username: admin.username,
        displayName: admin.display_name,
        sessionToken: token,
      };
    },

    async loginShop(body, meta, res) {
      await assertLoginRate(db, meta.ipAddress);
      const employeeId = Number.parseInt(String(body.employee_id ?? ""), 10);
      const password = String(body.password ?? "");
      if (!Number.isInteger(employeeId) || !password) {
        throw httpError(400, "Employee ID and password are required");
      }

      const identifier = String(employeeId);
      await authModel.markInactiveCompanies(db);
      const matches = await authModel.findEmployeeLogin(db, employeeId);
      let employee = matches.length === 1 ? matches[0] : null;
      if (matches.length > 1) {
        const passwordMatches = [];
        for (const row of matches) {
          if (row.password_hash && (await verifyPassword(password, row.password_hash))) {
            passwordMatches.push(row);
          }
        }
        if (passwordMatches.length === 1) {
          employee = passwordMatches[0];
        }
      }

      const fail = async (detail = "Invalid employee ID or password") => {
        await authModel.insertLoginAttempt(db, {
          actor_type: "EMPLOYEE",
          identifier,
          ip_address: meta.ipAddress,
          succeeded: false,
        });
        if (employee) {
          await authModel.recordEmployeeLoginFailure(db, employee.id, LOGIN_MAX_FAILURES, LOGIN_LOCK_MINUTES);
        }
        throw httpError(401, detail);
      };

      if (!canEmployeeSignIn(employee)) {
        await fail();
      }
      if (isLocked(employee.locked_until)) {
        await authModel.insertLoginAttempt(db, {
          actor_type: "EMPLOYEE",
          identifier,
          ip_address: meta.ipAddress,
          succeeded: false,
        });
        throw httpError(423, "Account is locked after repeated failed logins. Try again later.");
      }
      if (!(await verifyPassword(password, employee.password_hash))) {
        await fail();
      }

      await authModel.resetEmployeeLoginFailures(db, employee.id);
      await authModel.recordEmployeeLogin(db, employee.id);
      await authModel.insertLoginAttempt(db, {
        actor_type: "EMPLOYEE",
        identifier,
        ip_address: meta.ipAddress,
        succeeded: true,
      });

      const token = createSessionToken();
      const issuedAt = clockNow(settings);
      await authModel.insertSession(db, {
        token_hash: hashSessionToken(token),
        actor_type: "EMPLOYEE",
        employee_pk: employee.id,
        platform_admin_id: null,
        company_id: employee.company_id,
        expires_at: sessionExpiresAt(issuedAt),
      });
      res.setHeader("Set-Cookie", shopSessionCookie(token, cookieOptions(settings, issuedAt)));

      const permissions = await permissionsForEmployee(db, employee);
      await audit(
        { ...meta, actor: `employee:${employee.company_code}:${employee.employee_id}` },
        "LOGIN",
        "employee",
        employee.id,
        { employee_id: employee.employee_id, company_code: employee.company_code },
        employee.company_id,
      );
      const company = await authModel.getCompanyById(db, employee.company_id);
      return {
        user: serializeEmployee(employee, permissions),
        company: serializeCompany(company),
        must_change_password: Boolean(employee.must_change_password),
      };
    },

    async logoutShop(req, res) {
      const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
      if (token) {
        await authModel.deleteSession(db, hashSessionToken(token));
      }
      res.setHeader("Set-Cookie", clearShopSessionCookie(cookieOptions(settings)));
      return { ok: true };
    },

    async changePassword(auth, body, meta) {
      const currentPassword = String(body.current_password ?? "");
      const newPassword = String(body.new_password ?? "");
      if (!currentPassword || !newPassword) {
        throw httpError(400, "Current password and new password are required");
      }
      if (newPassword.length < 8) {
        throw httpError(400, "New password must be at least 8 characters");
      }
      if (newPassword === currentPassword) {
        throw httpError(400, "New password must be different from the current password");
      }
      const employee = await authModel.findEmployeeByPk(db, auth.employeePk);
      if (!employee || !(await verifyPassword(currentPassword, employee.password_hash))) {
        throw httpError(401, "Current password is incorrect");
      }
      const passwordHash = await hashPassword(newPassword);
      const updated = await authModel.updateEmployeePassword(db, employee.id, employee.company_id, passwordHash);
      await audit(meta, "PASSWORD_CHANGE", "employee", employee.id, { status: "ACTIVE" }, employee.company_id);
      const permissions = await permissionsForEmployee(db, { ...employee, ...updated, group_id: employee.group_id });
      return {
        user: serializeEmployee({ ...employee, ...updated, group_code: employee.group_code }, permissions),
        must_change_password: false,
      };
    },

    async getShopMe(auth) {
      const company = await authModel.getCompanyById(db, auth.companyId);
      return {
        user: {
          id: auth.employeePk,
          company_id: auth.companyId,
          employee_id: auth.employeeId,
          name: auth.name,
          profile_pic: auth.profilePic,
          group_code: auth.groupCode,
          status: auth.status,
          must_change_password: auth.mustChangePassword,
          is_demo: Boolean(auth.isDemo),
          permissions: auth.permissions,
        },
        company: serializeCompany(company),
        must_change_password: auth.mustChangePassword,
      };
    },

    async updateProfile(auth, body, meta) {
      const name = requiredText(body.name ?? auth.name, "name");
      const profilePic = body.profile_pic === undefined ? auth.profilePic : optionalImage(body.profile_pic, "profile_pic");
      const updated = await authModel.updateEmployeeProfile(db, auth.employeePk, auth.companyId, {
        name,
        profile_pic: profilePic,
      });
      await audit(meta, "UPDATE", "employee_profile", auth.employeePk, { name, profile_pic: profilePic }, auth.companyId);
      return serializeEmployee({ ...updated, group_code: auth.groupCode }, auth.permissions);
    },

    async updateCompanyLogo(auth, body, meta) {
      if (auth.groupCode !== GROUP_CODES.SUPER_ADMIN) {
        throw httpError(403, "Only a Super Admin can change the company logo");
      }
      const logo = optionalImage(body.logo, "logo");
      const updated = await authModel.updateCompanyLogo(db, auth.companyId, logo);
      if (!updated) throw httpError(404, "Company not found");
      await audit(meta, "UPDATE", "company_logo", auth.companyId, { has_logo: Boolean(logo) }, auth.companyId);
      return serializeCompany(updated);
    },

    async loginPlatform(body, meta, res) {
      await assertLoginRate(db, meta.ipAddress);
      const username = requiredText(body.username, "username");
      const password = String(body.password ?? "");
      if (!password) throw httpError(400, "Password is required");

      const admin = await authModel.findPlatformAdmin(db, username);
      const fail = async () => {
        await authModel.insertLoginAttempt(db, {
          actor_type: "PLATFORM",
          identifier: username,
          ip_address: meta.ipAddress,
          succeeded: false,
        });
        if (admin) {
          await authModel.recordPlatformLoginFailure(db, admin.id, LOGIN_MAX_FAILURES, LOGIN_LOCK_MINUTES);
        }
        throw httpError(401, "Invalid username or password");
      };

      if (!admin || !admin.is_active) await fail();
      if (isLocked(admin.locked_until)) {
        throw httpError(423, "Account is locked after repeated failed logins. Try again later.");
      }
      if (!(await verifyPassword(password, admin.password_hash))) await fail();

      await authModel.resetPlatformLoginFailures(db, admin.id);
      await authModel.insertLoginAttempt(db, {
        actor_type: "PLATFORM",
        identifier: username,
        ip_address: meta.ipAddress,
        succeeded: true,
      });
      const token = createSessionToken();
      const issuedAt = clockNow(settings);
      await authModel.insertSession(db, {
        token_hash: hashSessionToken(token),
        actor_type: "PLATFORM",
        employee_pk: null,
        platform_admin_id: admin.id,
        company_id: null,
        expires_at: sessionExpiresAt(issuedAt),
      });
      res.setHeader("Set-Cookie", platformSessionCookie(token, cookieOptions(settings, issuedAt)));
      await audit({ ...meta, actor: `platform:${admin.username}` }, "LOGIN", "platform_admin", admin.id, {
        username: admin.username,
      });
      return {
        user: { username: admin.username, display_name: admin.display_name },
      };
    },

    async logoutPlatform(req, res) {
      const token = parseCookies(req.headers.cookie)[PLATFORM_SESSION_COOKIE];
      const session = token ? await authModel.findSession(db, hashSessionToken(token)) : null;
      if (token) {
        await authModel.deleteSession(db, hashSessionToken(token));
      }
      if (session?.platform_admin_id) {
        await audit(
          { actor: `platform:${session.platform_admin_id}`, ipAddress: req.ip, userAgent: req.get?.("user-agent") },
          "LOGOUT",
          "platform_admin",
          session.platform_admin_id,
          { ok: true },
        );
      }
      res.setHeader("Set-Cookie", clearPlatformSessionCookie(cookieOptions(settings)));
      return { ok: true };
    },

    async refreshInactiveCompanies(meta = null) {
      const changed = await authModel.markInactiveCompanies(db);
      if (meta) {
        for (const company of changed) {
          await audit(meta, "UPDATE", "company", company.id, { status: "INACTIVE", reason: "no_login_60_days" }, company.id);
        }
      }
      return changed;
    },

    async listCompanies(meta = null) {
      await this.refreshInactiveCompanies(meta);
      const rows = await authModel.listCompanies(db);
      const companies = [];
      for (const row of rows) {
        companies.push({
          ...serializeCompany(row),
          employee_count: await authModel.countCompanyEmployees(db, row.id),
        });
      }
      if (meta) await audit(meta, "VIEW", "company_list", null, { count: companies.length });
      return { companies };
    },

    async getCompany(companyId, meta = null) {
      await this.refreshInactiveCompanies(meta);
      const company = await authModel.getCompanyById(db, parseId(companyId, "company id"));
      if (!company) throw httpError(404, "Company not found");
      const groups = await authModel.listCompanyGroups(db, company.id);
      if (meta) await audit(meta, "VIEW", "company", company.id, { code: company.code }, company.id);
      return {
        company: serializeCompany(company),
        groups: groups.map((group) => ({ id: String(group.id), code: group.code, name: group.name })),
      };
    },

    async getPlatformMetrics(meta = null) {
      await this.refreshInactiveCompanies(meta);
      const companies = await authModel.countCompanyStatuses(db);
      const employees = await authModel.countNewEmployees(db, startOfShopWeek(), startOfShopMonth());
      const payload = {
        companies: {
          active: Number(companies.active || 0),
          inactive: Number(companies.inactive || 0),
          suspended: Number(companies.suspended || 0),
        },
        employees: {
          this_week: Number(employees.this_week || 0),
          this_month: Number(employees.this_month || 0),
        },
      };
      if (meta) await audit(meta, "VIEW", "platform_metrics", null, payload.companies);
      return payload;
    },

    async platformMe(platformAuth, meta) {
      if (meta) {
        await audit(meta, "VIEW", "platform_admin", platformAuth.platformAdminId, {
          username: platformAuth.username,
        });
      }
      return { user: { username: platformAuth.username, display_name: platformAuth.displayName } };
    },

    async createCompany(body, meta) {
      const name = requiredText(body.name, "name");
      const logo = optionalImage(body.logo, "logo");
      const description = optionalText(body.description);
      const uen = optionalText(body.uen);
      const superAdminName = optionalText(body.super_admin_name);
      const superAdminPic = optionalImage(body.super_admin_profile_pic, "super_admin_profile_pic");
      rejectEmployeeIdChange(body);

      const created = await withTransaction(db, async (client) => {
        const nextCode = await authModel.nextCompanyCode(client);
        const code = nextCode < FIRST_COMPANY_CODE ? FIRST_COMPANY_CODE : nextCode;
        if (code % COMPANY_CODE_STEP !== 0) {
          throw httpError(500, "Unable to allocate company code");
        }
        const company = await authModel.insertCompany(client, { code, name, logo, description, uen });
        const groups = await seedCompanyGroups(client, company.id);
        await authModel.insertCompanySettings(client, company.id);
        await authModel.insertCompanyReceiptSequence(client, company.id);
        if (!superAdminName) {
          return { company, employee: null, temporaryPassword: null, employeeId: null };
        }
        const invited = await insertAllocatedEmployee(client, {
          companyId: company.id,
          name: superAdminName,
          profilePic: superAdminPic,
          groupId: groups[GROUP_CODES.SUPER_ADMIN].id,
        });
        return { company, employee: invited.employee, temporaryPassword: invited.temporaryPassword, employeeId: invited.employeeId };
      });

      await audit(meta, "CREATE", "company", created.company.id, serializeCompany(created.company), created.company.id);
      const payload = { company: serializeCompany(created.company) };
      if (created.employee) {
        payload.super_admin = {
          employee_id: created.employeeId,
          name: created.employee.name,
          group: GROUP_CODES.SUPER_ADMIN,
          status: "INVITED",
        };
        payload.credentials = {
          company_code: Number(created.company.code),
          employee_id: created.employeeId,
          temporary_password: created.temporaryPassword,
        };
      }
      return payload;
    },

    async updateCompany(companyId, body, meta) {
      const current = await authModel.getCompanyById(db, parseId(companyId, "company id"));
      if (!current) throw httpError(404, "Company not found");
      const name = body.name === undefined ? current.name : requiredText(body.name, "name");
      const logo = body.logo === undefined ? current.logo : optionalImage(body.logo, "logo");
      const description = body.description === undefined ? current.description : optionalText(body.description);
      const uen = body.uen === undefined ? current.uen : optionalText(body.uen);
      const status = body.status === undefined ? current.status : requiredText(body.status, "status");
      if (!COMPANY_STATUSES.includes(status)) throw httpError(400, "Invalid company status");
      const updated = await authModel.updateCompany(db, current.id, { name, logo, description, uen, status });
      await audit(meta, "UPDATE", "company", current.id, serializeCompany(updated), current.id);
      return serializeCompany(updated);
    },

    async createSuperAdminForCompany(companyId, body, meta) {
      const company = await authModel.getCompanyById(db, parseId(companyId, "company id"));
      if (!company) throw httpError(404, "Company not found");
      const count = await authModel.countCompanyEmployees(db, company.id);
      if (count > 0) {
        throw httpError(409, "This company already has employees");
      }
      let groups = await authModel.listCompanyGroups(db, company.id);
      if (!groups.length) {
        await withTransaction(db, async (client) => {
          await seedCompanyGroups(client, company.id);
        });
        groups = await authModel.listCompanyGroups(db, company.id);
      }
      const superAdminGroup = groups.find((group) => group.code === GROUP_CODES.SUPER_ADMIN);
      rejectEmployeeIdChange(body);
      const invited = await withTransaction(db, async (client) =>
        insertAllocatedEmployee(client, {
          companyId: company.id,
          name: requiredText(body.super_admin_name, "super_admin_name"),
          profilePic: optionalImage(body.super_admin_profile_pic, "super_admin_profile_pic"),
          groupId: superAdminGroup.id,
        }),
      );
      await audit(meta, "CREATE", "employee", invited.employee.id, { employee_id: invited.employeeId }, company.id);
      return {
        company: serializeCompany(company),
        super_admin: {
          employee_id: invited.employeeId,
          name: invited.employee.name,
          group: GROUP_CODES.SUPER_ADMIN,
          status: "INVITED",
        },
        credentials: {
          company_code: Number(company.code),
          employee_id: invited.employeeId,
          temporary_password: invited.temporaryPassword,
        },
      };
    },

    async listEmployees(companyId) {
      const rows = await authModel.listEmployees(db, companyId);
      const groups = await authModel.listCompanyGroups(db, companyId);
      const groupPermissions = {};
      for (const group of groups) {
        groupPermissions[group.code] =
          group.code === GROUP_CODES.SUPER_ADMIN
            ? [...ALL_PERMISSIONS]
            : await authModel.listGroupPermissions(db, group.id);
      }
      return {
        employees: rows.map((row) => serializeEmployee(row)),
        groups: groups.map((group) => ({
          code: group.code,
          name: group.name,
          permissions: groupPermissions[group.code],
        })),
      };
    },

    async createEmployee(companyId, body, meta, actor) {
      rejectCompanyDemoFlag(body);
      rejectEmployeeIdChange(body);
      const name = requiredText(body.name, "name");
      const profilePic = optionalImage(body.profile_pic, "profile_pic");
      const groupCode = requiredText(body.group_code, "group_code");
      if (!Object.values(GROUP_CODES).includes(groupCode)) {
        throw httpError(400, "Invalid group");
      }
      if (actor) assertCanAssignGroup(actor.groupCode, groupCode);
      const group = await authModel.getGroupByCode(db, companyId, groupCode);
      if (!group) throw httpError(400, "Group is not configured for this company");
      const invited = await withTransaction(db, async (client) =>
        insertAllocatedEmployee(client, {
          companyId,
          name,
          profilePic,
          groupId: group.id,
        }),
      );
      await audit(meta, "CREATE", "employee", invited.employee.id, { employee_id: invited.employeeId, group_code: groupCode }, companyId);
      return {
        employee: serializeEmployee({ ...invited.employee, group_code: groupCode }),
        credentials: {
          employee_id: invited.employeeId,
          temporary_password: invited.temporaryPassword,
        },
      };
    },

    async updateEmployee(companyId, employeePk, body, meta, actor) {
      rejectCompanyDemoFlag(body);
      rejectEmployeeIdChange(body);
      const current = await authModel.findEmployeeByPk(db, parseId(employeePk, "employee id"));
      if (!current || String(current.company_id) !== String(companyId)) {
        throw httpError(404, "Employee not found");
      }
      const name = body.name === undefined ? current.name : requiredText(body.name, "name");
      const profilePic = body.profile_pic === undefined ? current.profile_pic : optionalImage(body.profile_pic, "profile_pic");
      const groupCode = body.group_code === undefined ? current.group_code : requiredText(body.group_code, "group_code");
      const status = body.status === undefined ? current.status : requiredText(body.status, "status");
      if (!Object.values(GROUP_CODES).includes(groupCode)) throw httpError(400, "Invalid group");
      if (!EMPLOYEE_STATUSES.includes(status) && status !== "DISABLED") throw httpError(400, "Invalid status");
      const normalizedStatus = status === "DISABLED" ? "INACTIVE" : status;
      if (String(current.id) === String(actor.employeePk) && groupCode !== current.group_code) {
        throw httpError(400, "You cannot change your own group");
      }
      if (groupCode !== current.group_code) {
        assertCanAssignGroup(actor.groupCode, groupCode);
        assertCanAssignGroup(actor.groupCode, current.group_code);
        if (current.group_code === GROUP_CODES.SUPER_ADMIN && groupCode !== GROUP_CODES.SUPER_ADMIN) {
          const superAdmins = await authModel.countSuperAdmins(db, companyId);
          if (superAdmins <= 1) throw httpError(400, "The last Super Admin cannot be demoted");
        }
      }
      const group = await authModel.getGroupByCode(db, companyId, groupCode);
      const updated = await authModel.updateEmployee(db, current.id, companyId, {
        name,
        profile_pic: profilePic,
        group_id: group.id,
        status: normalizedStatus,
      });
      await audit(meta, "UPDATE", "employee", current.id, { group_code: groupCode, status: normalizedStatus }, companyId);
      return serializeEmployee({ ...updated, group_code: groupCode, is_demo: current.is_demo });
    },

    async listPlatformEmployees(query = {}, meta = null) {
      const companyId = query.company_id ? parseId(query.company_id, "company id") : null;
      const rows = await authModel.listAllEmployees(db, companyId);
      if (meta) await audit(meta, "VIEW", "employee_list", companyId, { count: rows.length }, companyId);
      return { employees: rows.map((row) => serializeEmployee(row)) };
    },

    async createPlatformEmployee(body, meta) {
      rejectEmployeeIdChange(body);
      const companyId = parseId(body.company_id, "company id");
      const company = await authModel.getCompanyById(db, companyId);
      if (!company) throw httpError(404, "Company not found");
      const name = requiredText(body.name, "name");
      const profilePic = optionalImage(body.profile_pic, "profile_pic");
      const groupCode = requiredText(body.group_code, "group_code");
      const status = body.status ? requiredText(body.status, "status") : "INVITED";
      if (!EMPLOYEE_STATUSES.includes(status)) throw httpError(400, "Invalid status");
      const group = await authModel.getGroupByCode(db, company.id, groupCode);
      if (!group) throw httpError(400, "Group is not configured for this company");
      const temporaryPassword = generateTemporaryPassword();
      const passwordHash = await hashPassword(temporaryPassword);
      const created = await withTransaction(db, async (client) => {
        for (let attempt = 0; attempt < 3; attempt += 1) {
          const allocated = await allocateEmployeeId(client, company.id);
          await client.query("SAVEPOINT employee_id_alloc");
          try {
            const employee = await authModel.insertEmployee(client, {
              company_id: company.id,
              employee_id: allocated.employeeId,
              name,
              profile_pic: profilePic,
              group_id: group.id,
              status,
              password_hash: passwordHash,
              must_change_password: true,
            });
            await client.query("RELEASE SAVEPOINT employee_id_alloc");
            return { employee, employeeId: allocated.employeeId };
          } catch (error) {
            await client.query("ROLLBACK TO SAVEPOINT employee_id_alloc");
            if (error?.code !== "23505" || attempt === 2) throw error;
          }
        }
        throw httpError(409, "Unable to allocate employee ID");
      });
      await audit(meta, "CREATE", "employee", created.employee.id, { employee_id: created.employeeId, group_code: groupCode, status }, company.id);
      return {
        employee: serializeEmployee({ ...created.employee, group_code: groupCode, company_code: company.code, company_name: company.name }),
        credentials: {
          company_code: Number(company.code),
          employee_id: created.employeeId,
          temporary_password: temporaryPassword,
        },
      };
    },

    async updatePlatformEmployee(employeePk, body, meta) {
      rejectEmployeeIdChange(body);
      const current = await authModel.findEmployeeByPk(db, parseId(employeePk, "employee id"));
      if (!current) throw httpError(404, "Employee not found");
      const name = body.name === undefined ? current.name : requiredText(body.name, "name");
      const profilePic = body.profile_pic === undefined ? current.profile_pic : optionalImage(body.profile_pic, "profile_pic");
      const groupCode = body.group_code === undefined ? current.group_code : requiredText(body.group_code, "group_code");
      const status = body.status === undefined ? current.status : requiredText(body.status, "status");
      const isDemo = body.is_demo === undefined ? Boolean(current.is_demo) : Boolean(body.is_demo);
      if (!EMPLOYEE_STATUSES.includes(status)) throw httpError(400, "Invalid status");
      const group = await authModel.getGroupByCode(db, current.company_id, groupCode);
      if (!group) throw httpError(400, "Group is not configured for this company");
      const updated = await authModel.updatePlatformEmployee(db, current.id, {
        name,
        profile_pic: profilePic,
        group_id: group.id,
        status,
        is_demo: isDemo,
      });
      if (status === "INACTIVE" || status === "SUSPENDED") {
        await authModel.deleteEmployeeSessions(db, current.id);
      }
      await audit(meta, "UPDATE", "employee", current.id, { group_code: groupCode, status, is_demo: isDemo }, current.company_id);
      return serializeEmployee({ ...updated, group_code: groupCode, company_code: current.company_code, company_name: current.company_name });
    },

    async resetPlatformEmployeePassword(employeePk, meta) {
      const current = await authModel.findEmployeeByPk(db, parseId(employeePk, "employee id"));
      if (!current) throw httpError(404, "Employee not found");
      const temporaryPassword = generateTemporaryPassword();
      const passwordHash = await hashPassword(temporaryPassword);
      await authModel.resetEmployeePassword(db, current.id, passwordHash);
      await authModel.deleteEmployeeSessions(db, current.id);
      await audit(meta, "PASSWORD_RESET", "employee", current.id, { must_change_password: true }, current.company_id);
      return {
        employee_id: Number(current.employee_id),
        company_code: Number(current.company_code),
        temporary_password: temporaryPassword,
        must_change_password: true,
      };
    },

    async listCompanyEmployeesForPlatform(companyId, meta = null) {
      const company = await authModel.getCompanyById(db, parseId(companyId, "company id"));
      if (!company) throw httpError(404, "Company not found");
      const rows = await authModel.listEmployees(db, company.id);
      if (meta) await audit(meta, "VIEW", "company_employees", company.id, { count: rows.length }, company.id);
      return {
        company: serializeCompany(company),
        employees: rows.map((row) => serializeEmployee(row)),
      };
    },

    async setEmployeeDemo(companyId, employeePk, body, meta) {
      const company = await authModel.getCompanyById(db, parseId(companyId, "company id"));
      if (!company) throw httpError(404, "Company not found");
      const current = await authModel.findEmployeeByPk(db, parseId(employeePk, "employee id"));
      if (!current || String(current.company_id) !== String(company.id)) {
        throw httpError(404, "Employee not found");
      }
      if (body.is_demo === undefined && body.isDemo === undefined) {
        throw httpError(400, "is_demo is required");
      }
      const isDemo = Boolean(body.is_demo ?? body.isDemo);
      const updated = await authModel.updateEmployeeIsDemo(db, current.id, company.id, isDemo);
      await audit(meta, "UPDATE", "employee_demo", current.id, { is_demo: isDemo }, company.id);
      return serializeEmployee({ ...updated, group_code: current.group_code });
    },

    async setAdminEmployeePermission(companyId, grant, meta) {
      const group = await authModel.getGroupByCode(db, companyId, GROUP_CODES.ADMIN);
      if (!group) throw httpError(404, "Admin group not found");
      if (grant) {
        await authModel.grantGroupPermission(db, group.id, PERMISSIONS.MANAGE_EMPLOYEES);
      } else {
        await authModel.revokeGroupPermission(db, group.id, PERMISSIONS.MANAGE_EMPLOYEES);
      }
      await audit(meta, "UPDATE", "group_permission", group.id, {
        group: GROUP_CODES.ADMIN,
        permission: PERMISSIONS.MANAGE_EMPLOYEES,
        granted: Boolean(grant),
      }, companyId);
      return { granted: Boolean(grant) };
    },
  };
}
