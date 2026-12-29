import { getJson, sendJson } from "@/api/http";

export type ShopCompany = {
  id: string;
  code: number;
  name: string;
  logo?: string;
  description?: string;
  uen?: string;
  status?: string;
};

export type CompanyGroup = { id: string; code: string; name: string };

export type PlatformEmployee = {
  id: string;
  company_id: string;
  employee_id: number;
  name: string;
  profile_pic?: string;
  group_code: string;
  status: string;
  is_demo: boolean;
  company_code?: number;
  company_name?: string;
  company_status?: string;
};

export type PlatformMetrics = {
  companies: { active: number; inactive: number; suspended: number };
  employees: { this_week: number; this_month: number };
};

export async function loginPlatform(body: { username: string; password: string }) {
  return sendJson<{ user: { username: string; display_name: string } }>("/platform/login", "post", body);
}

export async function logoutPlatform() {
  return sendJson<{ ok: boolean }>("/platform/logout", "post", {});
}

export async function getPlatformMe() {
  return getJson<{ user: { username: string; display_name: string } }>("/platform/me");
}

export async function getPlatformMetrics() {
  return getJson<PlatformMetrics>("/platform/metrics");
}

export async function listCompanies() {
  return getJson<{
    companies: Array<ShopCompany & { employee_count: number }>;
  }>("/platform/companies");
}

export async function getCompany(id: string) {
  return getJson<{ company: ShopCompany; groups: CompanyGroup[] }>(`/platform/companies/${id}`);
}

export async function createCompany(body: {
  name: string;
  logo?: string;
  description?: string;
  uen?: string;
  super_admin_name?: string;
}) {
  return sendJson<{
    company: ShopCompany;
    credentials?: { company_code: number; employee_id: number; temporary_password: string };
  }>("/platform/companies", "post", body);
}

export async function updateCompany(
  id: string,
  body: { name?: string; logo?: string; description?: string; uen?: string; status?: string },
) {
  return sendJson<ShopCompany>(`/platform/companies/${id}`, "put", body);
}

export async function listPlatformEmployees(companyId?: string) {
  return getJson<{ employees: PlatformEmployee[] }>(
    "/platform/employees",
    companyId ? { company_id: companyId } : undefined,
  );
}

export async function createPlatformEmployee(body: {
  company_id: string;
  name: string;
  profile_pic?: string;
  group_code: string;
  status: string;
}) {
  return sendJson<{
    employee: PlatformEmployee;
    credentials: { company_code: number; employee_id: number; temporary_password: string };
  }>("/platform/employees", "post", body);
}

export async function updatePlatformEmployee(
  id: string,
  body: { name?: string; profile_pic?: string; group_code?: string; status?: string; is_demo?: boolean },
) {
  return sendJson<PlatformEmployee>(`/platform/employees/${id}`, "put", body);
}

export async function resetPlatformEmployeePassword(id: string) {
  return sendJson<{
    employee_id: number;
    company_code: number;
    temporary_password: string;
    must_change_password: boolean;
  }>(`/platform/employees/${id}/reset-password`, "post", {});
}

export async function listCompanyEmployees(companyId: string) {
  return getJson<{
    company: ShopCompany;
    employees: PlatformEmployee[];
  }>(`/platform/companies/${companyId}/employees`);
}

export async function setEmployeeDemo(companyId: string, employeeId: string, isDemo: boolean) {
  return sendJson<PlatformEmployee>(`/platform/companies/${companyId}/employees/${employeeId}`, "put", {
    is_demo: isDemo,
  });
}

export async function createCompanySuperAdmin(
  id: string,
  body: { super_admin_name: string; super_admin_profile_pic?: string },
) {
  return sendJson<{
    company: ShopCompany;
    credentials: { company_code: number; employee_id: number; temporary_password: string };
  }>(`/platform/companies/${id}/super-admin`, "post", body);
}
