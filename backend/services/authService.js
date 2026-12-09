import crypto from "crypto";
import ApiError from "../utils/ApiError.js";
import { signToken, generateCsrfToken } from "../utils/jwt.js";

const safeEqual = (a, b) => {
  const hashA = crypto.createHash("sha256").update(String(a ?? "")).digest();
  const hashB = crypto.createHash("sha256").update(String(b ?? "")).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

export const getConfiguredAdmin = () => {
  const name = (process.env.ADMIN_USER || process.env.ADMIN_NAME || "Admin").trim();
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!email || !password) {
    throw ApiError.internal(
      "Admin credentials (ADMIN_EMAIL, ADMIN_PASSWORD) are not configured on the server"
    );
  }

  const pwdVersion = crypto
    .createHash("sha256")
    .update(`${email}:${password}`)
    .digest("hex")
    .slice(0, 16);

  return {
    name,
    email,
    password,
    role: "admin",
    isActive: true,
    pwdVersion,
  };
};

export const toPublicAdmin = (envAdmin) => ({
  name: envAdmin.name,
  email: envAdmin.email,
  role: envAdmin.role,
  isActive: envAdmin.isActive,
});

export const login = async (identifier, password) => {
  const envAdmin = getConfiguredAdmin();
  const normalizedInput = String(identifier || "").trim().toLowerCase();

  const matchesEmail = safeEqual(normalizedInput, envAdmin.email);
  const matchesUsername = safeEqual(normalizedInput, envAdmin.name.toLowerCase());
  const matchesPassword = safeEqual(String(password ?? ""), envAdmin.password);

  if ((!matchesEmail && !matchesUsername) || !matchesPassword) {
    throw ApiError.unauthorized("Invalid credentials");
  }

  const token = signToken({
    role: envAdmin.role,
    email: envAdmin.email,
    pwdVersion: envAdmin.pwdVersion,
  });
  const csrfToken = generateCsrfToken();

  return {
    admin: toPublicAdmin(envAdmin),
    token,
    csrfToken,
  };
};

export const getMe = async () => {
  const envAdmin = getConfiguredAdmin();
  return toPublicAdmin(envAdmin);
};
