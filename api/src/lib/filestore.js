/* Access-controlled file storage for uploaded documents.
 *
 * Binary content goes to a private Azure Blob container; nothing is public.
 * Downloads are only ever returned by authorized API endpoints (see
 * src/functions/files.js). Falls back to in-memory storage when no
 * connection string is configured, so tests and local dev need no Azure.
 *
 * The connection string is the same storage account used for Table Storage;
 * no secret is ever returned to a client. */

"use strict";

const { BlobServiceClient } = require("@azure/storage-blob");

const CONTAINER = "edupulse-files";
const memory = new Map(); // id -> { contentType, data: Buffer }

function connectionString() {
  return process.env.EDUPULSE_TABLE_CONNECTION || process.env.AzureWebJobsStorage || "";
}

function blobService() {
  const conn = connectionString();
  return conn ? BlobServiceClient.fromConnectionString(conn) : null;
}

/* Stores a binary buffer under `id`. Returns metadata (no secrets). */
async function saveFile(id, data, contentType) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data || "");
  const service = blobService();
  if (!service) {
    memory.set(id, { contentType: contentType || "application/octet-stream", data: buf });
    return { id, size: buf.length, contentType: contentType || "application/octet-stream", backend: "memory" };
  }
  const container = service.getContainerClient(CONTAINER);
  await container.createIfNotExists(); // private by default
  const blob = container.getBlockBlobClient(id);
  await blob.uploadData(buf, { blobHTTPHeaders: { blobContentType: contentType || "application/octet-stream" } });
  return { id, size: buf.length, contentType: contentType || "application/octet-stream", backend: "blob" };
}

/* Returns { contentType, data: Buffer } or null. Never exposes a public URL. */
async function getFile(id) {
  const service = blobService();
  if (!service) return memory.get(id) || null;
  const container = service.getContainerClient(CONTAINER);
  const blob = container.getBlockBlobClient(id);
  try {
    const download = await blob.downloadToBuffer();
    const props = await blob.getProperties();
    return { contentType: props.contentType || "application/octet-stream", data: download };
  } catch (err) {
    if (err.statusCode === 404) return null;
    throw err;
  }
}

/* Removes a stored file (used by the sandbox reset). Missing files are fine. */
async function deleteFile(id) {
  const service = blobService();
  if (!service) {
    memory.delete(id);
    return;
  }
  const container = service.getContainerClient(CONTAINER);
  try {
    await container.getBlockBlobClient(id).deleteIfExists();
  } catch (err) {
    if (err.statusCode !== 404) throw err;
  }
}

module.exports = { saveFile, getFile, deleteFile, CONTAINER };
