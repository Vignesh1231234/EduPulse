/* Restores a backup created by scripts/backup-tables.js and verifies it.
 *
 * Usage:
 *   node scripts/restore-tables.js <backup.json>
 *
 * Rows are upserted (idempotent), then every table is read back and compared
 * against the backup by row key. Exit code 0 only when every row is present. */

"use strict";

const fs = require("fs");
const path = require("path");
const { TableServiceClient, TableClient } = require("@azure/data-tables");

const READ_ONLY = ["timestamp", "etag", "odata.metadata", "odata.etag"];

function loadLocalSettings() {
  const file = path.join(__dirname, "..", "local.settings.json");
  if (!fs.existsSync(file)) return;
  const config = JSON.parse(fs.readFileSync(file, "utf8"));
  Object.entries(config.Values || {}).forEach(function (entry) {
    if (entry[1] && !process.env[entry[0]]) process.env[entry[0]] = entry[1];
  });
}

async function main() {
  loadLocalSettings();
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node scripts/restore-tables.js <backup.json>");
    process.exit(1);
  }
  const connection = process.env.EDUPULSE_TABLE_CONNECTION || process.env.AzureWebJobsStorage;
  if (!connection) {
    console.error("Missing EDUPULSE_TABLE_CONNECTION (or AzureWebJobsStorage).");
    process.exit(1);
  }

  const dump = JSON.parse(fs.readFileSync(file, "utf8"));
  const service = TableServiceClient.fromConnectionString(connection);
  let restored = 0;

  for (const name of Object.keys(dump.tables)) {
    const client = TableClient.fromConnectionString(connection, name);
    try {
      await client.createTable();
    } catch (err) {
      if (err.statusCode !== 409) throw err;
    }
    for (const row of dump.tables[name]) {
      const entity = {};
      Object.keys(row).forEach(function (key) {
        if (READ_ONLY.indexOf(key) === -1) entity[key] = row[key];
      });
      await client.upsertEntity(entity, "Replace");
      restored++;
    }
  }
  console.log("Restored " + restored + " rows from " + file);

  let verified = 0;
  let failed = 0;
  for (const name of Object.keys(dump.tables)) {
    const client = TableClient.fromConnectionString(connection, name);
    const expected = new Set(dump.tables[name].map(function (r) { return r.partitionKey + "|" + r.rowKey; }));
    let found = 0;
    for await (const row of client.listEntities()) {
      if (expected.has(row.partitionKey + "|" + row.rowKey)) found++;
    }
    const ok = found === expected.size;
    console.log("  " + name + ": " + found + "/" + expected.size + (ok ? " verified" : " MISMATCH"));
    if (ok) verified++; else failed++;
  }
  console.log(failed === 0 ? "Restore verified for all " + verified + " tables." : failed + " table(s) failed verification.");
  process.exit(failed === 0 ? 0 : 1);
}

main().catch(function (err) {
  console.error("Restore failed:", err.message);
  process.exit(1);
});
