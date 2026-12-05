"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const { buildAssignmentsView } = require("../lib/stats");

const handler = handle(async function () {
  const data = await getData();
  return json(buildAssignmentsView(data));
});

app.http("assignments", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "assignments",
  handler
});

module.exports = { handler };
