/* Faculty attendance marking and status lookup.
 *
 * POST /api/admin/attendance        faculty (assigned subject only)
 * GET  /api/admin/attendance/status?student=&subject=&date=
 *                                  student (own) / faculty (their subjects) / staff */

"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const { dataUserId, findAccount } = require("../lib/accounts");
const tables = require("../lib/tables");
const audit = require("../lib/audit");

const ATTENDANCE = "EduAttendance";
const VALID = ["P", "L", "A", "ML"];

function key(subject, date) {
  return subject + "|" + date;
}

const mark = handle(async function (request) {
  const auth = requireAuth(request, ["faculty"]);
  if (auth.error) return auth.error;
  const account = auth.account;

  let body;
  try {
    body = await request.json();
  } catch (err) {
    return fail(400, "invalid_json", "The body must be JSON.");
  }
  const student = String((body && body.student) || "").trim().toUpperCase();
  const subject = String((body && body.subject) || "").trim();
  const date = String((body && body.date) || "").trim();
  const status = String((body && body.status) || "").trim().toUpperCase();
  if (!student || !subject || !/^\d{4}-\d{2}-\d{2}$/.test(date) || VALID.indexOf(status) === -1) {
    return fail(400, "invalid_attendance", "Provide student, subject, date (YYYY-MM-DD) and status P/L/A/ML.");
  }
  if ((account.subjects || []).indexOf(subject) === -1) {
    return fail(403, "forbidden", "This subject is not assigned to you.");
  }
  if (!findAccount(student)) {
    return fail(404, "unknown_student", "No such student.");
  }

  const userId = dataUserId(student);
  const existing = await tables.get(ATTENDANCE, userId, key(subject, date));
  const before = existing ? existing.status : null;
  await tables.put(ATTENDANCE, userId, key(subject, date), { subject: subject, date: date, status: status });
  await audit.record({
    actor: account.usn,
    actorRole: account.role,
    action: "attendance_marked",
    entity: "attendance",
    entityId: subject + "|" + date,
    subject: student,
    detail: subject + " on " + date + " · " + (before || "none") + " -> " + status
  });
  return json({ student: student, subject: subject, date: date, before: before, after: status });
});

const status = handle(async function (request) {
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const account = auth.account;

  const student = String(request.query.get("student") || account.usn).trim().toUpperCase();
  const subject = String(request.query.get("subject") || "").trim();
  const date = String(request.query.get("date") || "").trim();
  if (!subject || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return fail(400, "invalid_query", "Provide subject and date (YYYY-MM-DD).");
  }
  if (account.role === "student" && account.usn !== student) {
    return fail(403, "forbidden", "You can only read your own attendance.");
  }
  if (account.role === "faculty" && (account.subjects || []).indexOf(subject) === -1) {
    return fail(403, "forbidden", "This subject is not assigned to you.");
  }

  const row = await tables.get(ATTENDANCE, dataUserId(student), key(subject, date));
  return json({ student: student, subject: subject, date: date, status: row ? row.status : null });
});

app.http("attendance-mark", { methods: ["POST"], authLevel: "anonymous", route: "admin/attendance", handler: mark });
app.http("attendance-status", { methods: ["GET"], authLevel: "anonymous", route: "admin/attendance/status", handler: status });

module.exports = { mark, status };
