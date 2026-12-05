"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const audit = require("../lib/audit");

const handler = handle(async function (request) {
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const account = auth.account;
  // students only ever see their own history; staff see everything
  const subject = account.role === "student" ? account.usn : null;
  const entries = await audit.listFor(subject);
  return json({ entries: entries.slice(0, 100) });
});

app.http("audit-list", { methods: ["GET"], authLevel: "anonymous", route: "audit", handler });

module.exports = { handler };
