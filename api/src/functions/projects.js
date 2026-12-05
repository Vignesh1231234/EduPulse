"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const { buildProjectsView } = require("../lib/stats");

const handler = handle(async function () {
  const data = await getData();
  return json(buildProjectsView(data));
});

app.http("projects", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "projects",
  handler
});

module.exports = { handler };
