/* Server-side academic sync (source of truth).
 *
 * POST /api/sync  { state } -> runSync result (applied, conflicts, log, proposals)
 *   auth: staff OR faculty (sync mutates academic data); students read-only via /api/summary.
 *
 * The pure engine lives in lib/sync.js and is unit-tested; this handler is thin. */

"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const { runSync } = require("../lib/sync");

const handler = handle(async function (request) {
  const auth = requireAuth(request, ["faculty", "staff"]);
  if (auth.error) return auth.error;

  let body;
  try { body = await request.json(); } catch (err) { return fail(400, "invalid_json", "The body must be JSON."); }
  const state = (body && body.state) || body || {};
  const result = runSync(state);
  return json(result);
});

app.http("sync", { methods: ["POST"], authLevel: "anonymous", route: "sync", handler });
module.exports = { handler };
