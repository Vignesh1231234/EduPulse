"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const { buildSummary } = require("../lib/stats");
const academics = require("../lib/academics");
const { PROGRAMME_CREDITS } = require("../lib/seed");

const handler = handle(async function () {
  const data = await getData();
  return json(Object.assign({}, buildSummary(data), {
    academics: academics.officialAcademics(data.semesters, PROGRAMME_CREDITS)
  }));
});

app.http("summary", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "summary",
  handler
});

module.exports = { handler };
