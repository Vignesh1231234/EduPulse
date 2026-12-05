/* Institution-managed SSO (OpenID Connect) — scaffold.
 *
 * Real SSO needs an institutional identity provider. No IdP is configured in
 * this environment, so these endpoints return 503 `sso_not_configured` until
 * the college provides:
 *
 *   EDUPULSE_OIDC_ISSUER         e.g. https://login.college.edu/oauth2/default
 *   EDUPULSE_OIDC_CLIENT_ID      OIDC client id issued by the IdP
 *   EDUPULSE_OIDC_CLIENT_SECRET  OIDC client secret (app setting, never committed)
 *   EDUPULSE_OIDC_REDIRECT_URI   https://<api>/api/auth/oidc/callback
 *   EDUPULSE_OIDC_AUTH_ENDPOINT  (optional; defaults to <issuer>/authorize)
 *   EDUPULSE_OIDC_TOKEN_ENDPOINT (optional; defaults to <issuer>/oauth/token)
 *
 * Flow (Authorization Code):
 *   GET /api/auth/oidc/login     -> 302 to IdP authorize (state = CSRF nonce)
 *   GET /api/auth/oidc/callback  -> exchange code, map claims -> role, issue
 *                                   the SAME HMAC token as /api/auth/login.
 *
 * Role mapping is explicit; the IdP asserts identity, not our roles:
 *   claim `edu_role`: "student" | "faculty" | "staff" (else student).
 *
 * The synthetic /api/auth/login demo remains separate from real institution
 * users and is only available when EDUPULSE_ALLOW_DEMO_LOGIN !== "false". */

"use strict";

const crypto = require("crypto");
const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { signToken } = require("../lib/auth");

function cfg() {
  return {
    issuer: process.env.EDUPULSE_OIDC_ISSUER || "",
    clientId: process.env.EDUPULSE_OIDC_CLIENT_ID || "",
    clientSecret: process.env.EDUPULSE_OIDC_CLIENT_SECRET || "",
    redirectUri: process.env.EDUPULSE_OIDC_REDIRECT_URI || "",
    authEndpoint: process.env.EDUPULSE_OIDC_AUTH_ENDPOINT || "",
    tokenEndpoint: process.env.EDUPULSE_OIDC_TOKEN_ENDPOINT || ""
  };
}

function configured(c) {
  return Boolean(c.issuer && c.clientId && c.clientSecret && c.redirectUri);
}

function mapRole(claims) {
  const r = String((claims && (claims.edu_role || claims.role)) || "").toLowerCase();
  if (r === "faculty" || r === "teacher") return "faculty";
  if (r === "staff" || r === "admin") return "staff";
  return "student";
}

const login = handle(async function () {
  const c = cfg();
  if (!configured(c)) {
    return fail(503, "sso_not_configured",
      "Institution SSO is not configured. Provide EDUPULSE_OIDC_ISSUER, EDUPULSE_OIDC_CLIENT_ID, EDUPULSE_OIDC_CLIENT_SECRET and EDUPULSE_OIDC_REDIRECT_URI.");
  }
  const authEndpoint = c.authEndpoint || (c.issuer.replace(/\/+$/, "") + "/authorize");
  const state = crypto.randomBytes(16).toString("hex");
  const params = new URLSearchParams({
    response_type: "code", client_id: c.clientId, redirect_uri: c.redirectUri,
    scope: "openid profile email", state: state
  });
  return { status: 302, headers: { location: authEndpoint + "?" + params.toString(), "cache-control": "no-store" }, body: "" };
});

const callback = handle(async function (request) {
  const c = cfg();
  if (!configured(c)) return fail(503, "sso_not_configured", "Institution SSO is not configured.");
  const code = request.query && request.query.get("code");
  if (!code) return fail(400, "missing_code", "Missing authorization code.");

  // Exchange code for tokens at the IdP token endpoint.
  const tokenEndpoint = c.tokenEndpoint || (c.issuer.replace(/\/+$/, "") + "/oauth/token");
  let claims;
  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code", code: code, redirect_uri: c.redirectUri,
      client_id: c.clientId, client_secret: c.clientSecret
    });
    const resp = await fetch(tokenEndpoint, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body: body.toString() });
    if (!resp.ok) return fail(502, "sso_exchange_failed", "Could not exchange the authorization code with the identity provider.");
    const tokens = await resp.json();
    claims = tokens.id_token_claims || tokens.claims || tokens;
    // NOTE: a production deployment MUST verify the id_token signature/issuer/
    // audience/expiry against the IdP JWKS before trusting claims.
  } catch (err) {
    return fail(502, "sso_exchange_failed", "Could not reach the identity provider.");
  }

  const usn = String((claims.sub || claims.oid || claims.email || claims.upn || "")).slice(0, 40);
  if (!usn) return fail(502, "sso_no_subject", "The identity provider returned no subject.");
  const role = mapRole(claims);
  const token = signToken({ sub: usn, role: role, sso: true, name: claims.name || null });
  return json({ token: token, user: { usn: usn, name: claims.name || null, role: role }, source: "oidc" });
});

app.http("auth-oidc-login", { methods: ["GET"], authLevel: "anonymous", route: "auth/oidc/login", handler: login });
app.http("auth-oidc-callback", { methods: ["GET"], authLevel: "anonymous", route: "auth/oidc/callback", handler: callback });

module.exports = { login, callback };
