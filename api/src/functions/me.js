"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const academics = require("../lib/academics");
const { PROGRAMME_CREDITS } = require("../lib/seed");

const handler = handle(async function () {
  const data = await getData();
  return json({
    user: data.user,
    subjects: data.subjects,
    academics: academics.officialAcademics(data.semesters, PROGRAMME_CREDITS),
    semesters: data.semesters || []
  });
});

app.http("me", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "me",
  handler
});

module.exports = { handler };
