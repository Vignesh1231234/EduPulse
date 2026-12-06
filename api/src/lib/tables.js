/* Shared Azure Table Storage plumbing for the workflow modules.
 * Falls back to in-memory storage when no connection string is configured,
 * so tests and local development need no Azure resources. */

"use strict";

const { TableClient } = require("@azure/data-tables");

const memory = {};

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

function memoryTable(table) {
  if (!memory[table]) memory[table] = [];
  return memory[table];
}

const RESERVED = ["partitionKey", "rowKey", "timestamp", "etag"];

function fromEntity(row) {
  const out = {};
  Object.keys(row).forEach(function (key) {
    if (RESERVED.indexOf(key) !== -1) return;
    out[key] = row[key];
  });
  return out;
}

function toEntity(partitionKey, rowKey, item) {
  const entity = { partitionKey: String(partitionKey), rowKey: String(rowKey) };
  Object.keys(item).forEach(function (key) {
    const value = item[key];
    entity[key] = typeof value === "object" && value !== null ? JSON.stringify(value) : String(value == null ? "" : value);
  });
  return entity;
}

/* OData property names are case-sensitive: Table Storage expects
 * `PartitionKey` (capital P/K), not the camelCase used by the SDK entities.
 * A lowercase filter silently matches nothing in Azure. */
function partitionFilter(partitionKey) {
  return "PartitionKey eq '" + String(partitionKey).replace(/'/g, "''") + "'";
}

async function list(table, partitionKey) {
  const client = clientFor(table);
  if (!client) {
    return memoryTable(table).filter(function (e) { return !partitionKey || e.partitionKey === partitionKey; }).map(function (e) { return Object.assign({}, e); });
  }
  await ensureTable(client);
  const rows = [];
  const options = partitionKey ? { queryOptions: { filter: partitionFilter(partitionKey) } } : {};
  for await (const row of client.listEntities(options)) {
    rows.push(Object.assign({ partitionKey: row.partitionKey, rowKey: row.rowKey }, fromEntity(row)));
  }
  return rows;
}

async function get(table, partitionKey, rowKey) {
  const client = clientFor(table);
  if (!client) {
    const found = memoryTable(table).find(function (e) { return e.partitionKey === partitionKey && e.rowKey === rowKey; });
    return found ? Object.assign({}, found) : null;
  }
  await ensureTable(client);
  try {
    const row = await client.getEntity(partitionKey, rowKey);
    return Object.assign({ partitionKey: row.partitionKey, rowKey: row.rowKey }, fromEntity(row));
  } catch (err) {
    if (err.statusCode === 404) return null;
    throw err;
  }
}

async function put(table, partitionKey, rowKey, item) {
  const client = clientFor(table);
  const entity = toEntity(partitionKey, rowKey, item);
  if (!client) {
    const store = memoryTable(table);
    const index = store.findIndex(function (e) { return e.partitionKey === entity.partitionKey && e.rowKey === entity.rowKey; });
    if (index >= 0) store[index] = entity; else store.push(entity);
    return entity;
  }
  await ensureTable(client);
  await client.upsertEntity(entity, "Replace");
  return entity;
}

/* Insert only if the row does not exist yet: returns false when it already did. */
async function insertIfAbsent(table, partitionKey, rowKey, item) {
  const client = clientFor(table);
  const entity = toEntity(partitionKey, rowKey, item);
  if (!client) {
    const store = memoryTable(table);
    const exists = store.some(function (e) { return e.partitionKey === entity.partitionKey && e.rowKey === entity.rowKey; });
    if (exists) return false;
    store.push(entity);
    return true;
  }
  await ensureTable(client);
  try {
    await client.createEntity(entity);
    return true;
  } catch (err) {
    if (err.statusCode === 409) return false;
    throw err;
  }
}

async function remove(table, partitionKey, rowKey) {
  const client = clientFor(table);
  if (!client) {
    const store = memoryTable(table);
    const index = store.findIndex(function (e) { return e.partitionKey === partitionKey && e.rowKey === rowKey; });
    if (index >= 0) store.splice(index, 1);
    return;
  }
  await ensureTable(client);
  try {
    await client.deleteEntity(partitionKey, rowKey);
  } catch (err) {
    if (err.statusCode !== 404) throw err;
  }
}

module.exports = { connectionString, clientFor, ensureTable, partitionFilter, list, get, put, insertIfAbsent, remove, memoryTable };
