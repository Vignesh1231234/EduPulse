"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const { buildMarksView } = require("../lib/stats");

const handler = handle(async function () {
  const data = await getData();
  return json(buildMarksView(data));
});

app.http("marks", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "marks",
  handler
});

module.exports = { handler };
