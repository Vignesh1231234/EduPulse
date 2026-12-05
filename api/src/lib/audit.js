/* Audit trail: who changed what and when.
 *
 * Entries are stored per subject (the student whose record changed), so a
 * student can only read the history of their own records. Never include
 * grades or medical details in the `detail` text - it ends up in logs. */

"use strict";

const tables = require("./tables");

const TABLE = "EduAudit";

async function record(entry) {
  const id = Date.now() + "-" + Math.random().toString(16).slice(2, 8);
  const item = {
    id: id,
    at: new Date().toISOString(),
    actor: entry.actor,
    actorRole: entry.actorRole,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId || "",
    subject: entry.subject || "global",
    detail: entry.detail || ""
  };
  await tables.put(TABLE, item.subject, id, item);
  return item;
}

async function listFor(subject) {
  const rows = await tables.list(TABLE);
  return rows
    .filter(function (e) { return !subject || e.subject === subject; })
    .sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
}

module.exports = { record, listFor };
