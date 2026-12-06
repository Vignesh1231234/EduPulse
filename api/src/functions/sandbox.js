/* Disposable sandbox for end-to-end testing.
 *
 * POST /api/sandbox/reset
 *   auth: staff OR a sandbox account (SBX-STU01 / SBX-FAC01)
 *   Clears everything the sandbox accounts created, restores attendance rows
 *   that differ from the seeded baseline, and drops the data cache.
 *
 * Accounts (password Sandbox@1234):
 *   SBX-STU01  student
 *   SBX-FAC01  faculty (Mathematics)
 *
 * Academic records are a single seeded student in this demo; the isolation
 * that matters (submissions, corrections, audit, idempotency) is partitioned
 * per account. */

"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const { sandboxAccounts } = require("../lib/accounts");
const tables = require("../lib/tables");
const filestore = require("../lib/filestore");
const store = require("../lib/store");
const { buildSeed } = require("../lib/seed");

const SUBMISSIONS = "EduSubmissions";
const FILES = "EduFiles";
const CORRECTIONS = "EduCorrections";
const IDEMPOTENCY = "EduIdempotency";
const AUDIT = "EduAudit";
const ATTENDANCE = "EduAttendance";
const { APPOINTMENTS, PAYMENTS } = require("./student-services");

function sandboxUsns() {
  return sandboxAccounts().map(function (a) { return a.usn; });
}

async function removeRows(table, partition) {
  const rows = await tables.list(table, partition);
  for (const row of rows) await tables.remove(table, partition, row.rowKey);
  return rows.length;
}

async function resetFiles(usn) {
  const rows = await tables.list(FILES, usn);
  for (const row of rows) {
    await filestore.deleteFile(row.id);
    await tables.remove(FILES, usn, row.rowKey);
  }
  return rows.length;
}

/* Restore only rows that differ from the seeded baseline; remove rows the
 * baseline does not contain. Fast (a handful of writes) and non-destructive
 * to the seeded data when nothing was changed. */
async function restoreAttendance() {
  const seed = buildSeed(new Date()).attendance;
  const rows = await tables.list(ATTENDANCE);
  let restored = 0;
  let removed = 0;
  for (const row of rows) {
    const base = (seed[row.subject] || {})[row.date];
    if (base === undefined) {
      await tables.remove(ATTENDANCE, row.partitionKey, row.rowKey);
      removed++;
    } else if (row.status !== base) {
      await tables.put(ATTENDANCE, row.partitionKey, row.rowKey, { subject: row.subject, date: row.date, status: base });
      restored++;
    }
  }
  return { restored, removed };
}

async function clearAudit(usns) {
  const rows = await tables.list(AUDIT);
  let removed = 0;
  for (const row of rows) {
    if (usns.indexOf(row.actor) !== -1) {
      await tables.remove(AUDIT, row.partitionKey, row.rowKey);
      removed++;
    }
  }
  return removed;
}

const handler = handle(async function (request) {
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const account = auth.account;
  if (!(account.role === "staff" || account.sandbox)) {
    return fail(403, "forbidden", "Only staff or sandbox accounts can reset the sandbox.");
  }

  const usns = sandboxUsns();
  const cleared = { submissions: 0, files: 0, corrections: 0, idempotency: 0, audit: 0, appointments: 0, demoPayments: 0 };
  for (const usn of usns) {
    cleared.submissions += await removeRows(SUBMISSIONS, usn);
    cleared.files += await resetFiles(usn);
    cleared.corrections += await removeRows(CORRECTIONS, usn);
    cleared.idempotency += await removeRows(IDEMPOTENCY, usn);
    cleared.appointments += await removeRows(APPOINTMENTS, usn);
    cleared.demoPayments += await removeRows(PAYMENTS, usn);
  }
  cleared.audit = await clearAudit(usns);
  const attendance = await restoreAttendance();
  store.clearCache();

  return json({
    reset: true,
    sandboxAccounts: usns,
    cleared: cleared,
    attendance: attendance,
    at: new Date().toISOString()
  });
});

app.http("sandbox-reset", { methods: ["POST"], authLevel: "anonymous", route: "sandbox/reset", handler });

module.exports = { handler };
