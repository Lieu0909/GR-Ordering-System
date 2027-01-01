import { httpError } from "../../utils-services/src/express/middleware.js";
import { clearPlatformSessionCookie, clearShopSessionCookie } from "./cookies.js";
import { SESSION_EXPIRED_CODE } from "./permissions.js";

export function createAuthMiddleware(authService, settings = {}) {
  const cookieClearOptions = { secure: Boolean(settings.cookieSecure) };

  async function attachShopAuth(req, res, next) {
    try {
      req.auth = await authService.resolveShopSession(req);
      next();
    } catch (error) {
      if (error?.code === SESSION_EXPIRED_CODE) {
        res.setHeader("Set-Cookie", clearShopSessionCookie(cookieClearOptions));
      }
      next(error);
    }
  }

  async function attachPlatformAuth(req, res, next) {
    try {
      req.platformAuth = await authService.resolvePlatformSession(req);
      next();
    } catch (error) {
      if (error?.code === SESSION_EXPIRED_CODE) {
        res.setHeader("Set-Cookie", clearPlatformSessionCookie(cookieClearOptions));
      }
      next(error);
    }
  }

  function requireShopAuth(req, _res, next) {
    if (!req.auth) {
      next(httpError(401, "Authentication required"));
      return;
    }
    next();
  }

  function requirePasswordChanged(req, _res, next) {
    if (req.auth?.mustChangePassword) {
      next(httpError(403, "Password change required"));
      return;
    }
    next();
  }

  function requireActiveEmployee(req, _res, next) {
    if (req.auth?.status !== "ACTIVE") {
      next(httpError(403, "Only active employees can use the POS"));
      return;
    }
    next();
  }

  function requirePermission(permission) {
    return (req, _res, next) => {
      if (!req.auth?.permissions?.includes(permission)) {
        next(httpError(403, "Permission denied"));
        return;
      }
      next();
    };
  }

  function requirePlatformAuth(req, _res, next) {
    if (!req.platformAuth) {
      next(httpError(401, "Platform authentication required"));
      return;
    }
    next();
  }

  return {
    attachShopAuth,
    attachPlatformAuth,
    requireShopAuth,
    requirePasswordChanged,
    requireActiveEmployee,
    requirePermission,
    requirePlatformAuth,
  };
}
