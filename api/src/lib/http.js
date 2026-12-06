/* Small HTTP helpers: consistent JSON responses, errors and CORS.
 * Phase 1 is public read-only data, so the default origin is "*". Set
 * EDUPULSE_ALLOWED_ORIGIN in Azure to lock it to the static site. */

"use strict";

function corsOrigin() {
  return process.env.EDUPULSE_ALLOWED_ORIGIN || "*";
}

function json(body, status = 200, headers = {}) {
  return {
    status,
    headers: Object.assign(
      {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "access-control-allow-origin": corsOrigin(),
        "x-content-type-options": "nosniff"
      },
      headers
    ),
    body: JSON.stringify(body)
  };
}

/* Every error carries a request id so a student can quote it in a support
 * ticket and staff can find the matching Application Insights entry. */
function requestId() {
  return "req_" + Date.now().toString(36) + Math.random().toString(16).slice(2, 8);
}

function fail(status, code, message) {
  return json({ error: { code, message, requestId: requestId() } }, status);
}

function handle(fn) {
  return async function wrapped(request, context) {
    try {
      return await fn(request, context);
    } catch (err) {
      if (context && typeof context.error === "function") {
        context.error(err);
      }
      return fail(500, "internal_error", "Something went wrong.");
    }
  };
}

function html(body, status = 200) {
  return {
    status: status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": corsOrigin(),
      "x-content-type-options": "nosniff"
    },
    body: body
  };
}

module.exports = { json, fail, handle, html, corsOrigin };
