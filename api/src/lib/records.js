/* Writable records (grievances, assignment submissions).
 *
 * Uses Azure Table Storage when EDUPULSE_TABLE_CONNECTION is set, and an
 * in-memory list otherwise so local development and tests need no setup. */

"use strict";

const { TableClient } = require("@azure/data-tables");

const TABLES = {
  grievances: "EduGrievances",
  submissions: "EduSubmissions"
};

const memory = {
  grievances: [],
  submissions: []
};

function connectionString() {
  return process.env.EDUPULSE_TABLE_CONNECTION || "";
}

function clientFor(table) {
  const conn = connectionString();
  return conn ? TableClient.fromConnectionString(conn, table) : null;
}

async function ensureTable(client) {
  try {
    await client.createTable();
  } catch (err) {
    if (err.statusCode !== 409) throw err;
  }
}

function toEntity(item) {
  const entity = { partitionKey: "edupulse", rowKey: item.id };
  Object.keys(item).forEach(function (key) {
    if (key === "id") return;
    const value = item[key];
    entity[key] = typeof value === "object" && value !== null ? JSON.stringify(value) : String(value == null ? "" : value);
  });
  return entity;
}

const RESERVED = ["partitionKey", "rowKey", "timestamp", "etag"];

function fromEntity(row) {
  const out = { id: row.rowKey };
  Object.keys(row).forEach(function (key) {
    if (RESERVED.indexOf(key) !== -1) return;
    out[key] = row[key];
  });
  return out;
}

async function list(kind) {
  const client = clientFor(TABLES[kind]);
  if (!client) return memory[kind].slice();
  await ensureTable(client);
  const rows = [];
  for await (const row of client.listEntities()) {
    rows.push(fromEntity(row));
  }
  return rows.sort(function (a, b) { return String(b.created).localeCompare(String(a.created)); });
}

async function add(kind, record) {
  const item = Object.assign({ created: new Date().toISOString() }, record);
  const client = clientFor(TABLES[kind]);
  if (!client) {
    memory[kind].unshift(item);
    return item;
  }
  await ensureTable(client);
  await client.upsertEntity(toEntity(item), "Replace");
  return item;
}

module.exports = { TABLES, list, add };
