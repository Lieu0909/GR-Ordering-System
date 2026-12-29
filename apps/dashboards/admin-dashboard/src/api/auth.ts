import { getJson, sendJson } from "@/api/http";

export type ShopCompany = {
  id: string;
  code: number;
  name: string;
  logo?: string;
  description?: string;
  status?: string;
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
