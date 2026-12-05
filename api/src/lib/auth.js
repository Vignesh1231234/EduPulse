/* Authentication primitives: password hashing and signed session tokens.
 *
 * Real deployments should federate with the institution's identity provider
 * (OIDC/SAML) instead of checking passwords. The token format and the role
 * checks stay the same either way, so an SSO assertion can replace the login
 * handler later without touching authorization. */

"use strict";

const crypto = require("crypto");

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const SECRET = process.env.EDUPULSE_AUTH_SECRET || "dev-only-secret-change-me";

function base64url(buffer) {
  return Buffer.from(buffer).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64url(value) {
  return Buffer.from(String(value).replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function hashPassword(password, salt) {
  const usedSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), usedSalt, 32).toString("hex");
  return { salt: usedSalt, hash: hash };
}

function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const hash = crypto.scryptSync(String(password), salt, 32).toString("hex");
  const a = Buffer.from(hash);
  const b = Buffer.from(expectedHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signToken(payload) {
  const body = Object.assign({ iat: Date.now(), exp: Date.now() + TOKEN_TTL_MS }, payload);
  const data = base64url(JSON.stringify(body));
  const signature = base64url(crypto.createHmac("sha256", SECRET).update(data).digest());
  return data + "." + signature;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const data = parts[0];
  const expected = base64url(crypto.createHmac("sha256", SECRET).update(data).digest());
  const given = Buffer.from(parts[1]);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return null;
  let payload;
  try {
    payload = JSON.parse(fromBase64url(data).toString("utf8"));
  } catch (err) {
    return null;
  }
  if (!payload.exp || payload.exp < Date.now()) return null;
  return payload;
}

/* Works with both a web Headers object and a plain object (tests). */
function headerValue(request, name) {
  const headers = (request && request.headers) || {};
  if (typeof headers.get === "function") return headers.get(name);
  return headers[name] || headers[String(name).toLowerCase()] || headers[String(name).toUpperCase()] || null;
}

function bearerToken(request) {
  const match = String(headerValue(request, "authorization") || "").match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

module.exports = { hashPassword, verifyPassword, signToken, verifyToken, bearerToken, headerValue };
