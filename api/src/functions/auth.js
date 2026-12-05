"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { signToken, verifyPassword } = require("../lib/auth");
const { findAccount, publicAccount } = require("../lib/accounts");
const { requireAuth } = require("../lib/session");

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

const me = handle(async function (request) {
  const auth = requireAuth(request);
  if (auth.error) return auth.error;
  return json({ user: publicAccount(auth.account) });
});

app.http("auth-login", { methods: ["POST"], authLevel: "anonymous", route: "auth/login", handler: login });
app.http("auth-me", { methods: ["GET"], authLevel: "anonymous", route: "auth/me", handler: me });

module.exports = { login, me };
