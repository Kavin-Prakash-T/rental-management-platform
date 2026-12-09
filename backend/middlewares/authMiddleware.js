import ApiError from "../utils/ApiError.js";
import { verifyToken } from "../utils/jwt.js";
import { getConfiguredAdmin, toPublicAdmin } from "../services/authService.js";

export const authenticate = async (req, _res, next) => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(ApiError.unauthorized("Authentication required. Please log in."));
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      return next(ApiError.unauthorized("Invalid or expired session. Please log in again."));
    }

    const envAdmin = getConfiguredAdmin();

    if (decoded.role !== "admin") {
      return next(ApiError.forbidden("Access denied. Admin privileges required."));
    }

    if (
      decoded.email !== envAdmin.email ||
      decoded.pwdVersion !== envAdmin.pwdVersion
    ) {
      return next(ApiError.unauthorized("Session invalidated. Please log in again."));
    }

    req.admin = toPublicAdmin(envAdmin);
    req.adminId = null;
    return next();
  } catch (err) {
    return next(err);
  }
};

export default authenticate;
