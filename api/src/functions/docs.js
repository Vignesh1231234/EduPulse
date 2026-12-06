/* Discoverable API surface.
 *
 * GET /api                  -> service overview (JSON) with documentation links
 * GET /api/docs             -> same overview (alias if the root route is taken)
 * GET /api/openapi.json     -> the OpenAPI 3.0 document
 * GET /api/swagger/index.html (and /api/swagger) -> Swagger UI
 *
 * The overview is generated from the OpenAPI spec so the two can never drift. */

"use strict";

const { app } = require("@azure/functions");
const { json, handle, html } = require("../lib/http");
const { spec } = require("../lib/openapi");
const { SANDBOX_PASSWORD } = require("../lib/accounts");

function endpointList() {
  const out = [];
  Object.keys(spec.paths).forEach(function (path) {
    Object.keys(spec.paths[path]).forEach(function (method) {
      const op = spec.paths[path][method];
      const secured = Array.isArray(op.security) && op.security.length > 0;
      out.push({
        method: method.toUpperCase(),
        path: "/api" + path,
        purpose: op.summary,
        auth: secured ? "Bearer token" : "Public",
        operationId: op.operationId
      });
    });
  });
  return out;
}

function overview() {
  return {
    service: spec.info.title,
    version: spec.info.version,
    status: "ok",
    documentation: {
      overview: "/api/docs",
      swaggerUi: "/api/swagger/index.html",
      openapi: "/api/openapi.json",
      health: "/api/health"
    },
    auth: {
      header: "Authorization: Bearer <token>",
      login: "POST /api/auth/login { usn, password }",
      institutionSso: "GET /api/auth/oidc/login (requires IdP configuration)",
      demoAccounts: {
        password: "Demo@1234",
        accounts: ["1NH23CS294 (student)", "FAC001 (faculty, Mathematics)", "FAC002 (faculty, Computer Science)", "STAFF01 (staff)"]
      },
      sandboxAccounts: {
        password: SANDBOX_PASSWORD,
        accounts: ["SBX-STU01 (student)", "SBX-FAC01 (faculty, Mathematics)"],
        reset: "POST /api/sandbox/reset (staff or sandbox account)"
      }
    },
    policies: {
      attendance: "Present + Late + approved Medical count as attended; Cancelled classes are excluded; rate = attended / (attended + absent).",
      academics: "One official CGPA/SGPA on the 10-point scale (CGPA 8.24 / 10). Marks-only values are labelled sgpaFromMarks.",
      writes: "Writes require an Idempotency-Key header; retries never duplicate records.",
      files: "Private storage; downloads only through GET /api/files/{id} with authorization."
    },
    endpoints: endpointList()
  };
}

const root = handle(async function () { return json(overview()); });
const openapi = handle(async function () { return json(spec); });
const swagger = handle(async function () {
  return html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>EduPulse API · Swagger UI</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"/>
  <style>body{margin:0;background:#fafafa}.topbar{display:none}</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: "/api/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        persistAuthorization: true,
        tryItOutEnabled: true
      });
    };
  </script>
</body>
</html>`);
});

app.http("api-overview", { methods: ["GET"], authLevel: "anonymous", route: "docs/overview", handler: root });

/* Azure Functions cannot mount an empty or "/" route, and a "{*path}" catch-all
 * shadows real endpoints, so /api/docs is the canonical overview URL. */
app.http("api-docs", { methods: ["GET"], authLevel: "anonymous", route: "docs", handler: root });
app.http("api-openapi", { methods: ["GET"], authLevel: "anonymous", route: "openapi.json", handler: openapi });
app.http("api-swagger-ui", { methods: ["GET"], authLevel: "anonymous", route: "swagger/index.html", handler: swagger });
app.http("api-swagger", { methods: ["GET"], authLevel: "anonymous", route: "swagger", handler: swagger });

module.exports = { root, openapi, swagger, overview };
