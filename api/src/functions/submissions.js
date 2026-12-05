/* Assignment submissions â€” protected, idempotent, real file storage.
 *
 * POST /api/submissions
 *   auth: student (own submissions) Â· faculty/staff
 *   headers: Authorization: Bearer, Idempotency-Key (>=8 chars; retries are safe)
 *   body: { assignmentId, title, subject, fileName, fileBase64, contentType, teacher }
 *   Validation: PDF only (name + MIME), <= 5 MB decoded. A real PDF is stored
 *   privately; a timestamped receipt is returned and persisted.
 *
 * GET /api/submissions
 *   auth: student sees own Â· faculty sees their subjects Â· staff sees all
 *
 * POST /api/submissions/{id}/grade
 *   auth: faculty of the subject OR staff. { grade, feedback, review }
 *   review: approved | rejected | needs_revision. Audited. */

"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { requireAuth } = require("../lib/session");
const { headerValue } = require("../lib/auth");
const idempotency = require("../lib/idempotency");
const audit = require("../lib/audit");
const tables = require("../lib/tables");
const filestore = require("../lib/filestore");

const SUBMISSIONS = "EduSubmissions";
const FILES = "EduFiles";
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const REVIEWS = ["approved", "rejected", "needs_revision"];

function id(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(16).slice(2, 8);
}

/* minimal structural check that this is really a PDF */
function looksLikePdf(buf) {
  return buf.length >= 5 && buf.slice(0, 5).toString("latin1") === "%PDF-";
}

async function readSubmission(submissionId) {
  const rows = await tables.list(SUBMISSIONS);
  return rows.find(function (s) { return s.id === submissionId; }) || null;
}

async function listSubmissions(account) {
  const rows = await tables.list(SUBMISSIONS);
  return rows.filter(function (s) {
    if (account.role === "staff") return true;
    if (account.role === "student") return s.usn === account.usn;
    if (account.role === "faculty") return (account.subjects || []).indexOf(s.subject) !== -1;
    return false;
  });
}

async function createSubmission(request, account) {
  const key = headerValue(request, "idempotency-key") || "";

  let body;
  try { body = await request.json(); } catch (err) { return fail(400, "invalid_json", "The body must be JSON."); }

  const fileName = String((body && body.fileName) || "").trim();
  const title = String((body && body.title) || "").trim();
  const subject = String((body && body.subject) || "").trim();
  if (!/\.pdf$/i.test(fileName)) return fail(400, "invalid_file", "Only PDF files are accepted (name must end in .pdf).");
  if (!title) return fail(400, "invalid_title", "The assignment title is required.");
  const declaredType = String((body && body.contentType) || "application/pdf").toLowerCase();
  if (declaredType && declaredType !== "application/pdf" && declaredType !== "application/octet-stream") {
    return fail(400, "invalid_file", "Only PDF files are accepted.");
  }

  const b64 = String((body && body.fileBase64) || "");
  if (!b64) return fail(400, "invalid_file", "A PDF file is required.");
  let buf;
  try { buf = Buffer.from(b64, "base64"); } catch (err) { return fail(400, "invalid_file", "Could not read the file."); }
  if (!buf.length) return fail(400, "invalid_file", "The PDF is empty.");
  if (buf.length > MAX_BYTES) return fail(413, "file_too_large", "PDF must be 5 MB or smaller.");
  if (!looksLikePdf(buf)) return fail(400, "invalid_file", "Only PDF files are accepted.");

  // students can only submit as themselves
  const usn = account.role === "student" ? account.usn : String((body && body.usn) || account.usn).slice(0, 20);

  // Only the successful mutation is cached under the idempotency key;
  // validation failures above return before any key is reserved.
  return idempotency.runOnce(usn, key, async function () {
    const submissionId = id("sb");
    const fileId = id("f");

    await filestore.saveFile(fileId, buf, "application/pdf");
    await tables.put(FILES, usn, fileId, {
      id: fileId, ownerUsn: usn, kind: "submission", subject: subject.slice(0, 60),
      fileName: fileName.slice(0, 160), contentType: "application/pdf",
      size: buf.length, createdAt: new Date().toISOString()
    });

    const submittedAt = new Date().toISOString();
    const submission = {
      id: submissionId,
      receiptId: submissionId.toUpperCase(),
      assignmentId: String((body && body.assignmentId) || "").slice(0, 40),
      title: title.slice(0, 160),
      subject: subject.slice(0, 60),
      usn: usn,
      fileName: fileName.slice(0, 160),
      contentType: "application/pdf",
      size: buf.length,
      fileId: fileId,
      fileUrl: "/api/files/" + fileId, // authorized download; never a public blob URL
      teacher: String((body && body.teacher) || "").slice(0, 80),
      status: "submitted",
      review: "awaiting_review",
      grade: null,
      feedback: "",
      submittedAt: submittedAt
    };
    await tables.put(SUBMISSIONS, usn, submissionId, submission);
    await audit.record({
      actor: account.usn, actorRole: account.role, action: "assignment_submitted",
      entity: "submission", entityId: submissionId, subject: usn,
      detail: "PDF submitted for " + title.slice(0, 80) // no file contents in audit
    });

    return json({
      submission: submission,
      receipt: {
        submissionId: submissionId, receiptId: submission.receiptId, submittedAt: submittedAt,
        assignmentId: submission.assignmentId, fileName: submission.fileName,
        fileId: fileId, fileUrl: submission.fileUrl, size: buf.length, teacher: submission.teacher
      }
    }, 201);
  });
}
async function gradeSubmission(request, account, submissionId) {
  const key = headerValue(request, "idempotency-key") || "";
  return idempotency.runOnce(account.usn, key, async function () {
    if (account.role !== "faculty" && account.role !== "staff") {
      return fail(403, "forbidden", "Only teaching staff can grade.");
    }
    const submission = await readSubmission(submissionId);
    if (!submission) return fail(404, "not_found", "Submission not found.");
    if (account.role === "faculty" && (account.subjects || []).indexOf(submission.subject) === -1) {
      return fail(403, "forbidden", "You can only grade your own subjects.");
    }
    let body;
    try { body = await request.json(); } catch (err) { return fail(400, "invalid_json", "The body must be JSON."); }

    const review = String((body && body.review) || "approved").toLowerCase();
    if (REVIEWS.indexOf(review) === -1) return fail(400, "invalid_review", "review must be approved, rejected or needs_revision.");
    let grade = null;
    if (body && body.grade != null && body.grade !== "") {
      grade = Number(body.grade);
      if (isNaN(grade) || grade < 0) return fail(400, "invalid_grade", "grade must be a number >= 0.");
    }
    const feedback = String((body && body.feedback) || "").slice(0, 1000);

    const before = submission.review || "awaiting_review";
    const updated = Object.assign({}, submission, {
      review: review,
      status: review === "needs_revision" ? "needs_revision" : (review === "approved" ? "graded" : "submitted"),
      grade: grade,
      feedback: feedback,
      gradedAt: new Date().toISOString(),
      gradedBy: account.usn
    });
    await tables.put(SUBMISSIONS, submission.usn, submission.id, updated);
    await audit.record({
      actor: account.usn, actorRole: account.role, action: review === "needs_revision" ? "revision_requested" : "graded",
      entity: "submission", entityId: submission.id, subject: submission.usn,
      detail: "review " + before + " -> " + review // grade itself not in audit detail
    });
    return json({ submission: updated });
  });
}

const handler = handle(async function (request) {
  const method = String(request.method || "GET").toUpperCase();
  const params = request.params || {};
  const auth = requireAuth(request, ["student", "faculty", "staff"]);
  if (auth.error) return auth.error;
  const account = auth.account;

  if (method === "POST" && params.id) return gradeSubmission(request, account, params.id);
  if (method === "POST") return createSubmission(request, account);

  const submissions = await listSubmissions(account);
  submissions.sort(function (a, b) { return String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")); });
  return json({ submissions: submissions });
});

app.http("submissions", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  route: "submissions",
  handler
});

app.http("submissions-grade", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "submissions/{id}/grade",
  handler
});

module.exports = { handler };
