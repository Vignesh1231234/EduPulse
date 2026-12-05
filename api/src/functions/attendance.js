"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { getData } = require("../lib/store");
const { buildAttendanceView, currentMonthKey } = require("../lib/stats");

const handler = handle(async function (request) {
  const data = await getData();
  const subject = request.query.get("subject") || data.subjects[0];
  const month = request.query.get("month") || currentMonthKey();

  if (!data.subjects.includes(subject)) {
    return fail(400, "invalid_subject", "Unknown subject: " + subject);
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return fail(400, "invalid_month", "month must use the YYYY-MM format.");
  }

  return json(buildAttendanceView(data, { subject, month }));
});

app.http("attendance", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "attendance",
  handler
});

module.exports = { handler };
