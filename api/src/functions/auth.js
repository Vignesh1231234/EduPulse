"use strict";

const crypto = require("crypto");
const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { signToken, verifyPassword } = require("../lib/auth");
const { findAccount, publicAccount } = require("../lib/accounts");
const { requireAuth } = require("../lib/session");

/* Normalise YYYY-MM-DD, DD-MM-YYYY and DD/MM/YYYY to YYYY-MM-DD. */
function normalizeDob(raw) {
  const s = String(raw || "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return m[1] + "-" + m[2] + "-" + m[3];
  m = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (m) return m[3] + "-" + m[2] + "-" + m[1];
  return null;
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

const login = handle(async function (request) {
  let body;
  try {
    body = await request.json();
  } catch (err) {
    return fail(400, "invalid_json", "The body must be JSON.");
  }
  const usn = String((body && body.usn) || "").trim().toUpperCase();
  const password = String((body && body.password) || "");
  const account = findAccount(usn);
  if (!account || !verifyPassword(password, account.salt, account.passwordHash)) {
    return fail(401, "invalid_credentials", "USN or password is incorrect.");
  }
  const token = signToken({ sub: account.usn, role: account.role });
  return json({ token: token, user: publicAccount(account) });
});

/* Demo identity bridge for the static site's USN + DOB form.
 *
 * The SERVER verifies the date of birth and decides the role from the account
 * record; a client-sent role is ignored. Production deployments replace this
 * with the institution's OIDC flow (auth-oidc.js). This endpoint is a demo
 * convenience, never a production credential. */
const demoLogin = handle(async function (request) {
  let body;
  try {
    body = await request.json();
  } catch (err) {
    return fail(400, "invalid_json", "The body must be JSON.");
  }
  const usn = String((body && body.usn) || "").trim().toUpperCase();
  const dob = normalizeDob(body && body.dob);
  const account = findAccount(usn);
  if (!account || !account.dob || !dob || !safeEqual(dob, account.dob)) {
    return fail(401, "invalid_credentials", "USN or date of birth is incorrect.");
  }
  const token = signToken({ sub: account.usn, role: account.role });
  return json({ token: token, user: publicAccount(account), method: "demo-dob" });
});

const me = handle(async function (request) {
  const auth = requireAuth(request);
  if (auth.error) return auth.error;
  return json({ user: publicAccount(auth.account) });
});

app.http("auth-login", { methods: ["POST"], authLevel: "anonymous", route: "auth/login", handler: login });
app.http("auth-demo-login", { methods: ["POST"], authLevel: "anonymous", route: "auth/demo-login", handler: demoLogin });
app.http("auth-me", { methods: ["GET"], authLevel: "anonymous", route: "auth/me", handler: me });

module.exports = { login, demoLogin, me };
