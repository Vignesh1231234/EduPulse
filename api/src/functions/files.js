/* Access-controlled private file storage.
 *
 * POST /api/files
 *   auth: signed in. Body { fileName, contentType, fileBase64, kind, subject }.
 *   kind: "submission" | "certificate" | "document". Private blob; no public URL.
 *   Validation: type + size.  kind=certificate also allows JPEG/PNG (not PDF-only).
 *   Returns { file, fileUrl } where fileUrl is the authorized download path.
 *
 * GET /api/files/{id}
 *   auth: signed in. Only the owner, teaching staff for that subject, or staff.
 *   Returns original bytes. Never a public blob URL. */

"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle, corsOrigin } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const tables = require("../lib/tables");
const filestore = require("../lib/filestore");

const FILES = "EduFiles";
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const KINDS = ["submission", "certificate", "document"];
const PDF_TYPES = ["application/pdf"];
const CERT_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const BLOCKED_EXT = /\.(exe|dll|sh|bat|cmd|js|html?|svg|php|jar|msi|scr|com|vbs|ps1)$/i;

function id(prefix) { return prefix + Date.now().toString(36) + Math.random().toString(16).slice(2, 8); }

function extOf(name) { const m = String(name || "").match(/\.[a-z0-9]+$/i); return m ? m[0].toLowerCase() : ""; }

async function upload(request, account) {
  let body;
  try { body = await request.json(); } catch (err) { return fail(400, "invalid_json", "The body must be JSON."); }
  const fileName = String((body && body.fileName) || "").trim();
  const contentType = String((body && body.contentType) || "").toLowerCase();
  const kind = KINDS.indexOf(String((body && body.kind) || "document")) !== -1 ? String((body && body.kind) || "document") : "document";
  const subject = String((body && body.subject) || "").slice(0, 60);

  if (!fileName) return fail(400, "invalid_file", "A file name is required.");
  if (BLOCKED_EXT.test(fileName)) return fail(400, "invalid_file", "That file type is not allowed.");
  const allowedTypes = kind === "certificate" ? CERT_TYPES : PDF_TYPES;
  const extOk = kind === "certificate"
    ? /\.(pdf|jpe?g|png|webp)$/i.test(fileName)
    : /\.pdf$/i.test(fileName);
  if (!extOk) return fail(400, "invalid_file", kind === "certificate" ? "PDF, JPEG or PNG required." : "Only PDF files are accepted.");
  if (contentType && allowedTypes.indexOf(contentType) === -1) return fail(400, "invalid_file", "File type not allowed.");

  const b64 = String((body && body.fileBase64) || "");
  if (!b64) return fail(400, "invalid_file", "File content is required.");
  let buf;
  try { buf = Buffer.from(b64, "base64"); } catch (err) { return fail(400, "invalid_file", "Could not read the file."); }
  if (!buf.length) return fail(400, "invalid_file", "The file is empty.");
  if (buf.length > MAX_BYTES) return fail(413, "file_too_large", "File must be 5 MB or smaller.");

  const fileId = id("f");
  const ct = contentType || (extOf(fileName) === ".pdf" ? "application/pdf" : (kind === "certificate" ? "image/jpeg" : "application/pdf"));
  await filestore.saveFile(fileId, buf, ct);
  const meta = { id: fileId, ownerUsn: account.usn, kind: kind, subject: subject, fileName: fileName.slice(0, 160), contentType: ct, size: buf.length, createdAt: new Date().toISOString() };
  await tables.put(FILES, account.usn, fileId, meta);
  return json({ file: meta, fileUrl: "/api/files/" + fileId }, 201);
}

const handler = handle(async function (request) {
  const method = String(request.method || "GET").toUpperCase();
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const account = auth.account;

  if (method === "POST") return upload(request, account);

  const id = (request.params && request.params.id) || "";
  const rows = await tables.list(FILES);
  const file = rows.find(function (f) { return f.id === id; });
  if (!file) return fail(404, "not_found", "File not found.");

  const allowed =
    account.role === "staff" ||
    file.ownerUsn === account.usn ||
    (account.role === "faculty" && (account.subjects || []).indexOf(file.subject || "") !== -1) ||
    (account.role === "faculty" && file.kind === "certificate"); // teacher-only review of certificates
  if (!allowed) return fail(403, "forbidden", "You do not have access to this file.");

  const stored = await filestore.getFile(id);
  if (!stored) return fail(404, "not_found", "File content is no longer available.");

  return {
    status: 200,
    headers: {
      "content-type": stored.contentType || "application/octet-stream",
      "cache-control": "no-store",
      "access-control-allow-origin": corsOrigin(),
      "x-content-type-options": "nosniff",
      "content-disposition": 'attachment; filename="' + String(file.fileName || id).replace(/[\r\n"]/g, "") + '"'
    },
    body: stored.data
  };
});

app.http("files-upload", { methods: ["POST"], authLevel: "anonymous", route: "files", handler });
app.http("files-download", { methods: ["GET"], authLevel: "anonymous", route: "files/{id}", handler });

module.exports = { handler };
