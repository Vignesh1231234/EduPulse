/* Exports every table in the storage account to a JSON file.
 *
 * Usage:
 *   node scripts/backup-tables.js [outFile]
 *
 * Restore with scripts/restore-tables.js. */

"use strict";

const fs = require("fs");
const path = require("path");
const { TableServiceClient, TableClient } = require("@azure/data-tables");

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
  const connection = process.env.EDUPULSE_TABLE_CONNECTION || process.env.AzureWebJobsStorage;
  if (!connection) {
    console.error("Missing EDUPULSE_TABLE_CONNECTION (or AzureWebJobsStorage).");
    process.exit(1);
  }

  const service = TableServiceClient.fromConnectionString(connection);
  const dump = { exportedAt: new Date().toISOString(), tables: {} };

  for await (const table of service.listTables()) {
    const client = TableClient.fromConnectionString(connection, table.name);
    const rows = [];
    for await (const entity of client.listEntities()) rows.push(entity);
    dump.tables[table.name] = rows;
  }

  const outFile = process.argv[2] || path.join(__dirname, "..", "backup-" + Date.now() + ".json");
  fs.writeFileSync(outFile, JSON.stringify(dump, null, 2));
  const total = Object.keys(dump.tables).reduce(function (n, name) { return n + dump.tables[name].length; }, 0);
  console.log("Backup written to " + outFile + " (" + Object.keys(dump.tables).length + " tables, " + total + " rows)");
}

main().catch(function (err) {
  console.error("Backup failed:", err.message);
  process.exit(1);
});
