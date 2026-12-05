/* Request authentication and role checks.
 *
 * Every protected handler calls requireAuth(request, roles) and returns the
 * error response when the caller is not allowed. Permissions are enforced here
 * on the server, never only in the UI. */

"use strict";

const { bearerToken, verifyToken } = require("./auth");
const { findAccount } = require("./accounts");
const { fail } = require("./http");

function authenticate(request) {
  const payload = verifyToken(bearerToken(request));
  if (!payload) return null;
  const account = findAccount(payload.sub);
  if (account) return account;
  // Institution-managed SSO: token issued after IdP verification; no synthetic
  // account exists. Identity comes from the signed claims; roles are explicit.
  if (payload.sso) {
    return { usn: payload.sub, name: payload.name || null, role: payload.role || "student", subjects: [], sso: true, demo: false };
  }
  return null;
}

function requireAuth(request, roles) {
  const account = authenticate(request);
  if (!account) {
    return { error: fail(401, "unauthorized", "Sign in required.") };
  }
  if (Array.isArray(roles) && roles.length && roles.indexOf(account.role) === -1) {
    return { error: fail(403, "forbidden", "You do not have access to this action.") };
  }
  return { account: account };
}

function canSeeStudent(account, studentUsn) {
  if (!account) return false;
  if (account.role === "staff") return true;
  if (account.role === "student") return account.usn === studentUsn;
  if (account.role === "faculty") return true; // course scope is checked per subject
  return false;
}

module.exports = { authenticate, requireAuth, canSeeStudent };
