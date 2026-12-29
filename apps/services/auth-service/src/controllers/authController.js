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
    async updateCompanyLogo(req, res) {
      res.json(await authService.updateCompanyLogo(req.auth, req.body ?? {}, requestMeta(req)));
    },
    async listEmployees(req, res) {
      res.json(await authService.listEmployees(req.auth.companyId));
    },
    async createEmployee(req, res) {
      res.status(201).json(await authService.createEmployee(req.auth.companyId, req.body ?? {}, requestMeta(req), req.auth));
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
      res.json(await authService.platformMe(req.platformAuth, requestMeta(req)));
    },
    async listCompanies(req, res) {
      res.json(await authService.listCompanies(requestMeta(req)));
    },
    async getCompany(req, res) {
      res.json(await authService.getCompany(req.params.id, requestMeta(req)));
    },
    async updateCompany(req, res) {
      res.json(await authService.updateCompany(req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async platformMetrics(req, res) {
      res.json(await authService.getPlatformMetrics(requestMeta(req)));
    },
    async listPlatformEmployees(req, res) {
      res.json(await authService.listPlatformEmployees(req.query ?? {}, requestMeta(req)));
    },
    async createPlatformEmployee(req, res) {
      res.status(201).json(await authService.createPlatformEmployee(req.body ?? {}, requestMeta(req)));
    },
    async updatePlatformEmployee(req, res) {
      res.json(await authService.updatePlatformEmployee(req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async resetPlatformEmployeePassword(req, res) {
      res.json(await authService.resetPlatformEmployeePassword(req.params.id, requestMeta(req)));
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
      res.json(await authService.listCompanyEmployeesForPlatform(req.params.id, requestMeta(req)));
    },
    async setEmployeeDemo(req, res) {
      res.json(
        await authService.setEmployeeDemo(req.params.id, req.params.employeeId, req.body ?? {}, requestMeta(req)),
      );
    },
  };
}
