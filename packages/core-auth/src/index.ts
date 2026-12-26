export {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  PASSWORD_HASH_ITERATIONS,
  PASSWORD_ALPHABET,
  getAuthJwtSecret,
} from "./constants";

export type { UserRole, SessionClaims, SessionTokenInput, PasswordCredential } from "./session";
export {
  signSessionToken,
  verifySessionToken,
  hashPassword,
  verifyPassword,
  generateRandomPassword,
  generatePasswordSalt,
} from "./session";

export { getPasswordRequirementText, validatePasswordForRole } from "./password-policy";
export { isDemoProvisioningEnabled } from "./demo-provisioning";

export {
  getCookieValueFromHeader,
  getRequestSessionClaims,
  buildRequestUnauthorizedResponse,
  buildRequestForbiddenResponse,
  buildRequestServiceUnavailableResponse,
  requireRequestSessionClaims,
  requireRoleRequestClaims,
  requireActiveRequestSessionClaims,
  requireActiveRoleRequestClaims,
} from "./request-guards";
export type {
  RequestGuardResult,
  ActiveCredentialVerifier,
  SessionTokenVerifier,
} from "./request-guards";
export { resetStudentPasswordResponse } from "./student-password";
export { changePasswordResponse } from "./change-password";
