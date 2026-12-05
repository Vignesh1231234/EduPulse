"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const { buildSummary } = require("../lib/stats");

const handler = handle(async function () {
  const data = await getData();
  return json(buildSummary(data));
});

app.http("summary", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "summary",
  handler
});

module.exports = { handler };
