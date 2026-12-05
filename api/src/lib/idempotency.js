/* Idempotent writes.
 *
 * A client sends an Idempotency-Key header with a write. The first request
 * reserves the key, runs the operation and stores the response. Replays with
 * the same key (double clicks, retries) return the stored response instead of
 * creating a second record. */

"use strict";

const tables = require("./tables");

const TABLE = "EduIdempotency";

function normaliseKey(key) {
  return String(key || "").trim().slice(0, 120);
}

/* returns { state: "new" } | { state: "in_progress" } | { state: "done", response } */
async function begin(actor, key) {
  const reserved = await tables.insertIfAbsent(TABLE, actor, key, { status: "in_progress", at: new Date().toISOString() });
  if (reserved) return { state: "new" };
  const existing = await tables.get(TABLE, actor, key);
  if (!existing) return { state: "new" };
  if (existing.status === "done" && existing.response) {
    let response;
    try { response = JSON.parse(existing.response); } catch (err) { response = null; }
    if (response) return { state: "done", response: response };
  }
  return { state: "in_progress" };
}

async function complete(actor, key, response) {
  await tables.put(TABLE, actor, key, { status: "done", at: new Date().toISOString(), response: JSON.stringify(response) });
}

async function release(actor, key) {
  await tables.remove(TABLE, actor, key);
}

/* Runs fn once per (actor, key). Returns the http response object. */
async function runOnce(actor, key, fn) {
  const cleanKey = normaliseKey(key);
  if (cleanKey.length < 8) {
    return { status: 400, headers: {}, body: JSON.stringify({ error: { code: "missing_idempotency_key", message: "Send an Idempotency-Key header (at least 8 characters)." } }) };
  }
  const state = await begin(actor, cleanKey);
  if (state.state === "done") return state.response;
  if (state.state === "in_progress") {
    return { status: 409, headers: {}, body: JSON.stringify({ error: { code: "in_progress", message: "This request is already being processed." } }) };
  }
  try {
    const response = await fn();
    await complete(actor, cleanKey, response);
    return response;
  } catch (err) {
    await release(actor, cleanKey);
    throw err;
  }
}

module.exports = { runOnce, begin, complete, release };
