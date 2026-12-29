import request from "supertest";

export const TEST_SETTINGS = {
  corsOrigins: "http://localhost:2000",
  authSecret: "test-auth-secret",
  platformAdminUsername: "platform",
  platformAdminPassword: "platform-test-password",
  platformAdminDisplayName: "Platform Admin",
  cookieSecure: false,
};

export function cookieHeader(response) {
  const raw = response.headers["set-cookie"];
  if (!raw) return "";
  return (Array.isArray(raw) ? raw : [raw]).map((entry) => String(entry).split(";")[0]).join("; ");
}

let bootstrapIpCounter = 1;

function nextTestIp() {
  bootstrapIpCounter += 1;
  return `198.51.100.${(bootstrapIpCounter % 200) + 1}`;
}

export async function bootstrapShop(app, { name = "Test Shop", superAdminName = "Owner" } = {}) {
  const ip = nextTestIp();
  await app.locals.authService.ensurePlatformAdmin();
  const platformLogin = await request(app).post("/v1/platform/login").set("X-Forwarded-For", ip).send({
    username: TEST_SETTINGS.platformAdminUsername,
    password: TEST_SETTINGS.platformAdminPassword,
  });
  const platformCookie = cookieHeader(platformLogin);
  const created = await request(app)
    .post("/v1/platform/companies")
    .set("Cookie", platformCookie)
    .send({
      name,
      super_admin_name: superAdminName,
    });
  const credentials = created.body.credentials;
  const login = await request(app).post("/v1/auth/login").set("X-Forwarded-For", ip).send({
    company_code: credentials.company_code,
    employee_id: credentials.employee_id,
    password: credentials.temporary_password,
  });
  const invitedCookie = cookieHeader(login);
  const changed = await request(app)
    .post("/v1/auth/change-password")
    .set("Cookie", invitedCookie)
    .send({
      current_password: credentials.temporary_password,
      new_password: "changed-password-1",
    });
  return {
    platformCookie,
    cookie: cookieHeader(changed) || invitedCookie,
    credentials,
    company: created.body.company,
    password: "changed-password-1",
  };
}

export function authed(app, cookie) {
  return {
    get: (url) => request(app).get(url).set("Cookie", cookie),
    post: (url) => request(app).post(url).set("Cookie", cookie),
    put: (url) => request(app).put(url).set("Cookie", cookie),
    patch: (url) => request(app).patch(url).set("Cookie", cookie),
    delete: (url) => request(app).delete(url).set("Cookie", cookie),
  };
}
