"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const records = require("../lib/records");

const handler = handle(async function (request) {
  const method = String(request.method || "GET").toUpperCase();

  if (method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch (err) {
      return fail(400, "invalid_json", "The body must be JSON.");
    }
    const text = String((body && body.text) || "").trim();
    if (text.length < 5) return fail(400, "invalid_text", "Describe the issue first.");
    if (text.length > 2000) return fail(400, "text_too_long", "Keep the description under 2000 characters.");

    const item = await records.add("grievances", {
      id: "gr" + Date.now(),
      category: String((body && body.category) || "Other").slice(0, 40),
      severity: String((body && body.severity) || "low").slice(0, 12),
      text: text,
      status: "open",
      anonymous: true
    });
    return json({ grievance: item }, 201);
  }

  const items = await records.list("grievances");
  return json({ grievances: items });
});

app.http("grievances", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  route: "grievances",
  handler
});

module.exports = { handler };
