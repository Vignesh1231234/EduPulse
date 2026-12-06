"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const { getData } = require("../lib/store");
const academics = require("../lib/academics");
const tables = require("../lib/tables");
const { PROGRAMME_CREDITS } = require("../lib/seed");

const handler = handle(async function (request) {
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const account = auth.account;

  const data = await getData();
  const attendance = academics.overallAttendance(data.attendance);

  const subjectPercents = {};
  Object.keys(data.marks || {}).forEach(function (subject) {
    const mark = data.marks[subject];
    const scored = (mark.exams || []).reduce(function (sum, e) { return sum + e.score; }, 0);
    const max = (mark.exams || []).reduce(function (sum, e) { return sum + e.max; }, 0);
    subjectPercents[subject] = max ? Math.min(100, Math.round((100 * scored) / max)) : 0;
  });
  const internalAvg = Object.keys(subjectPercents).length
    ? Math.round(Object.keys(subjectPercents).reduce(function (sum, s) { return sum + subjectPercents[s]; }, 0) / Object.keys(subjectPercents).length)
    : 0;

  // Official CGPA/SGPA come from the semester record (10-point scale), the
  // same source every endpoint uses. The marks-derived value is kept separate.
  const official = academics.officialAcademics(data.semesters, PROGRAMME_CREDITS);
  const sgpaFromMarks = academics.sgpa(subjectPercents);

  const feeRows = await tables.list("EduFees", account.usn);
  const feeDue = feeRows.filter(function (f) { return f.status !== "paid"; }).reduce(function (sum, f) { return sum + (Number(f.amount) || 0); }, 0);
  const backlogRows = await tables.list("EduBacklogs", account.usn);
  const activeBacklogs = backlogRows.filter(function (b) { return b.status === "active"; }).length;

  const result = academics.eligibility({
    attendanceRate: attendance.rate,
    internalAvg: internalAvg,
    cgpa: official.cgpa,
    feeDue: feeDue,
    activeBacklogs: activeBacklogs
  });

  return json({
    student: account.usn,
    attendance: attendance,
    internalAvg: internalAvg,
    academics: official,
    sgpa: official.sgpa,
    cgpa: official.cgpa,
    scale: official.scale,
    sgpaFromMarks: sgpaFromMarks, // clearly separate: current marks only
    feeDue: feeDue,
    activeBacklogs: activeBacklogs,
    eligible: result.eligible,
    checks: result.checks,
    computedAt: new Date().toISOString()
  });
});

app.http("eligibility", { methods: ["GET"], authLevel: "anonymous", route: "eligibility", handler });

module.exports = { handler };
