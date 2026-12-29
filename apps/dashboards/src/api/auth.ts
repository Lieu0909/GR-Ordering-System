import { api, readApi } from "@/api/client";
import { getJson, sendJson } from "@/api/http";

export type Permission =
  | "MANAGE_PROFILE"
  | "MANAGE_REPORT"
  | "MANAGE_GENERAL_SETTING"
  | "MANAGE_EMPLOYEES"
  | "MANAGE_MENU"
  | "MANAGE_LISTING"
  | "MANAGE_ORDER_FORM";

export type ShopUser = {
  id: string;
  company_id: string;
  employee_id: number;
  name: string;
  profile_pic: string;
  group_code: string;
  status: string;
  must_change_password: boolean;
  permissions: Permission[];
};

export type ShopCompany = {
  id: string;
  code: number;
  name: string;
  logo?: string;
  description?: string;
  status?: string;
};

export type ShopSession = {
  user: ShopUser;
  company: ShopCompany;
  must_change_password: boolean;
};

export async function loginShop(body: { company_code: string; employee_id: string; password: string }) {
  return sendJson<ShopSession>("/auth/login", "post", body);
}

export async function logoutShop() {
  return sendJson<{ ok: boolean }>("/auth/logout", "post", {});
}

export async function getShopMe() {
  return getJson<ShopSession>("/auth/me");
}

export async function changePassword(body: { current_password: string; new_password: string }) {
  return sendJson<ShopSession>("/auth/change-password", "post", body);
}

export async function updateProfile(body: { name: string; profile_pic: string }) {
  return sendJson<ShopUser>("/auth/profile", "put", body);
}

export type EmployeeRow = {
  id: string;
  employee_id: number;
  name: string;
  profile_pic: string;
  group_code: string;
  status: string;
};

export async function listEmployees() {
  return getJson<{
    employees: EmployeeRow[];
    groups: { code: string; name: string; permissions: Permission[] }[];
  }>("/employees");
}

export async function createEmployee(body: { name: string; profile_pic?: string; group_code: string }) {
  return sendJson<{ employee: EmployeeRow; credentials: { employee_id: number; temporary_password: string } }>(
    "/employees",
    "post",
    body,
  );
}

export async function updateEmployee(
  id: string,
  body: { name?: string; group_code?: string; status?: string; profile_pic?: string },
) {
  return sendJson<EmployeeRow>(`/employees/${id}`, "put", body);
}

export async function setAdminEmployeePermission(granted: boolean) {
  return sendJson<{ granted: boolean }>("/groups/admin/manage-employees", "put", { granted });
}

export async function loginPlatform(body: { username: string; password: string }) {
  return sendJson<{ user: { username: string; display_name: string } }>("/platform/login", "post", body);
}

export async function logoutPlatform() {
  return sendJson<{ ok: boolean }>("/platform/logout", "post", {});
}

export async function getPlatformMe() {
  return getJson<{ user: { username: string; display_name: string } }>("/platform/me");
}

export async function listCompanies() {
  return getJson<{
    companies: Array<ShopCompany & { employee_count: number }>;
  }>("/platform/companies");
}

export async function createCompany(body: {
  name: string;
  logo?: string;
  description?: string;
  super_admin_name: string;
  super_admin_profile_pic?: string;
}) {
  return sendJson<{
    company: ShopCompany;
    credentials: { company_code: number; employee_id: number; temporary_password: string };
  }>("/platform/companies", "post", body);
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

export async function tryGetShopMe() {
  const response = await api("/auth/me").get();
  if (response.status === 401) return null;
  return readApi<ShopSession>(response);
}
