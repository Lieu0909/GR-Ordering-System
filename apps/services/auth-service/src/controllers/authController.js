import { requestMeta } from "../../../utils-services/src/http.js";

export function createAuthController(authService) {
  return {
    async login(req, res) {
      res.json(await authService.loginShop(req.body ?? {}, requestMeta(req), res));
    },
    async logout(req, res) {
      res.json(await authService.logoutShop(req, res));
    },
    async me(req, res) {
      res.json(await authService.getShopMe(req.auth));
    },
    async changePassword(req, res) {
      res.json(await authService.changePassword(req.auth, req.body ?? {}, requestMeta(req)));
    },
    async updateProfile(req, res) {
      res.json(await authService.updateProfile(req.auth, req.body ?? {}, requestMeta(req)));
    },
    async listEmployees(req, res) {
      res.json(await authService.listEmployees(req.auth.companyId));
    },
    async createEmployee(req, res) {
      res.status(201).json(await authService.createEmployee(req.auth.companyId, req.body ?? {}, requestMeta(req)));
    },
    async updateEmployee(req, res) {
      res.json(
        await authService.updateEmployee(
          req.auth.companyId,
          req.params.id,
          req.body ?? {},
          requestMeta(req),
          req.auth,
        ),
      );
    },
    async setAdminEmployeePermission(req, res) {
      res.json(
        await authService.setAdminEmployeePermission(
          req.auth.companyId,
          Boolean(req.body?.granted),
          requestMeta(req),
        ),
      );
    },
    async platformLogin(req, res) {
      res.json(await authService.loginPlatform(req.body ?? {}, requestMeta(req), res));
    },
    async platformLogout(req, res) {
      res.json(await authService.logoutPlatform(req, res));
    },
    async platformMe(req, res) {
      res.json({ user: { username: req.platformAuth.username, display_name: req.platformAuth.displayName } });
    },
    async listCompanies(_req, res) {
      res.json(await authService.listCompanies());
    },
    async createCompany(req, res) {
      res.status(201).json(await authService.createCompany(req.body ?? {}, requestMeta(req)));
    },
    async createSuperAdmin(req, res) {
      res.status(201).json(
        await authService.createSuperAdminForCompany(req.params.id, req.body ?? {}, requestMeta(req)),
      );
    },
    async listCompanyEmployees(req, res) {
      res.json(await authService.listCompanyEmployeesForPlatform(req.params.id));
    },
    async setEmployeeDemo(req, res) {
      res.json(
        await authService.setEmployeeDemo(req.params.id, req.params.employeeId, req.body ?? {}, requestMeta(req)),
      );
    },
  };
}
