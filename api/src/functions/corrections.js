/* Attendance correction workflow.
 *
 * student  -> POST /api/corrections            (request a correction, idempotent)
 * anyone   -> GET  /api/corrections            (own records / assigned subjects / all)
 * faculty  -> POST /api/corrections/{id}/decision
 *             approves or rejects; an approval writes the attendance change and
 *             the audit entry in the same idempotent operation.
 */

"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const { headerValue } = require("../lib/auth");
const { dataUserId } = require("../lib/accounts");
const tables = require("../lib/tables");
const audit = require("../lib/audit");
const idempotency = require("../lib/idempotency");

const CORRECTIONS = "EduCorrections";
const ATTENDANCE = "EduAttendance";

function attendanceKey(subject, date) {
  return subject + "|" + date;
}

async function attendanceStatus(userId, subject, date) {
  const row = await tables.get(ATTENDANCE, userId, attendanceKey(subject, date));
  return row ? row.status : null;
}

async function listVisible(account) {
  const rows = await tables.list(CORRECTIONS);
  if (account.role === "student") return rows.filter(function (r) { return r.student === account.usn; });
  if (account.role === "faculty") return rows.filter(function (r) { return (account.subjects || []).indexOf(r.subject) !== -1; });
  return rows;
}

const list = handle(async function (request) {
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const rows = await listVisible(auth.account);
  return json({ corrections: rows.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }) });
});

const create = handle(async function (request) {
  const auth = requireAuth(request, ["student"]);
  if (auth.error) return auth.error;
  const account = auth.account;

  let body;
  try {
    body = await request.json();
  } catch (err) {
    return fail(400, "invalid_json", "The body must be JSON.");
  }
  const subject = String((body && body.subject) || "").trim();
  const date = String((body && body.date) || "").trim();
  const reason = String((body && body.reason) || "").trim();
  const requestedStatus = ["P", "L", "A"].indexOf(body && body.requestedStatus) !== -1 ? body.requestedStatus : "P";
  if (!subject || !/^\d{4}-\d{2}-\d{2}$/.test(date) || reason.length < 5) {
    return fail(400, "invalid_correction", "Provide subject, date (YYYY-MM-DD) and a reason of at least 5 characters.");
  }

  const key = headerValue(request, "idempotency-key");
  return idempotency.runOnce(account.usn, key, async function () {
    const userId = dataUserId(account);
    const current = await attendanceStatus(userId, subject, date);
    const id = "cr" + Date.now() + Math.random().toString(16).slice(2, 6);
    const record = {
      student: account.usn,
      subject: subject,
      date: date,
      reason: reason,
      currentStatus: current || "",
      requestedStatus: requestedStatus,
      status: "pending",
      decidedBy: "",
      decidedAt: "",
      createdAt: new Date().toISOString()
    };
    await tables.put(CORRECTIONS, account.usn, id, record);
    await audit.record({ actor: account.usn, actorRole: account.role, action: "correction_requested", entity: "attendance", entityId: id, subject: account.usn, detail: subject + " on " + date });
    return json({ correction: Object.assign({ id: id }, record) }, 201);
  });
});

const decide = handle(async function (request) {
  const auth = requireAuth(request, ["faculty"]);
  if (auth.error) return auth.error;
  const account = auth.account;
  const id = String((request.params && request.params.id) || "");
  const rows = await tables.list(CORRECTIONS);
  const correction = rows.find(function (r) { return r.rowKey === id; });
  if (!correction) return fail(404, "not_found", "Correction not found.");
  if ((account.subjects || []).indexOf(correction.subject) === -1) {
    return fail(403, "forbidden", "This subject is not assigned to you.");
  }

  let body;
  try {
    body = await request.json();
  } catch (err) {
    return fail(400, "invalid_json", "The body must be JSON.");
  }
  const decision = String((body && body.decision) || "");
  if (["approve", "reject"].indexOf(decision) === -1) {
    return fail(400, "invalid_decision", "decision must be approve or reject.");
  }

  const key = headerValue(request, "idempotency-key");
  return idempotency.runOnce(account.usn, key, async function () {
    const studentId = dataUserId(correction.student);
    const before = await attendanceStatus(studentId, correction.subject, correction.date);
    const status = decision === "approve" ? "approved" : "rejected";
    if (decision === "approve") {
      await tables.put(ATTENDANCE, studentId, attendanceKey(correction.subject, correction.date), {
        subject: correction.subject,
        date: correction.date,
        status: correction.requestedStatus
      });
    }
    const updated = Object.assign({}, correction, { status: status, decidedBy: account.usn, decidedAt: new Date().toISOString() });
    await tables.put(CORRECTIONS, correction.student, id, updated);
    await audit.record({
      actor: account.usn,
      actorRole: account.role,
      action: "correction_" + status,
      entity: "attendance",
      entityId: id,
      subject: correction.student,
      detail: correction.subject + " on " + correction.date + " · " + (before || "none") + " -> " + (decision === "approve" ? correction.requestedStatus : "unchanged")
    });
    return json({ correction: Object.assign({ id: id }, updated), attendanceBefore: before || null, attendanceAfter: decision === "approve" ? correction.requestedStatus : before || null });
  });
});

app.http("corrections-list", { methods: ["GET"], authLevel: "anonymous", route: "corrections", handler: list });
app.http("corrections-create", { methods: ["POST"], authLevel: "anonymous", route: "corrections", handler: create });
app.http("corrections-decide", { methods: ["POST"], authLevel: "anonymous", route: "corrections/{id}/decision", handler: decide });

module.exports = { list, create, decide };
