import { describe, it, expect } from "vitest";
import health from "../src/functions/health.js";
import me from "../src/functions/me.js";
import summary from "../src/functions/summary.js";
import attendance from "../src/functions/attendance.js";
import marks from "../src/functions/marks.js";
import assignments from "../src/functions/assignments.js";
import projects from "../src/functions/projects.js";
import grievances from "../src/functions/grievances.js";
import submissions from "../src/functions/submissions.js";
import { signToken } from "../src/lib/auth.js";
import { findAccount } from "../src/lib/accounts.js";

const context = { log() {}, warn() {}, error() {} };

function request(query = {}) {
  return { query: new URLSearchParams(query) };
}

async function call(mod, query) {
  const response = await mod.handler(request(query), context);
  return {
    status: response.status,
    headers: response.headers,
    body: JSON.parse(response.body)
  };
}

describe("GET /api/health", () => {
  it("reports ok", async () => {
    const res = await call(health);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.dataMode).toBe("memory");
  });
});

describe("GET /api/me", () => {
  it("returns the demo user", async () => {
    const res = await call(me);
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe("Vignesh V");
    expect(res.body.subjects).toHaveLength(6);
  });
});

describe("GET /api/summary", () => {
  it("returns dashboard aggregates", async () => {
    const res = await call(summary);
    expect(res.status).toBe(200);
    expect(res.body.assignments).toEqual({ pending: 4, overdue: 1 });
    expect(res.body.projects).toEqual({ active: 1, avgProgress: 65 });
    expect(res.body.attendance.rate).toBeGreaterThanOrEqual(0);
    expect(res.body.marks.grade.letter).toBe("B+");
    expect(res.body.trend).toHaveLength(30);
  });
});

describe("GET /api/attendance", () => {
  it("defaults to the first subject and current month", async () => {
    const res = await call(attendance);
    expect(res.status).toBe(200);
    expect(res.body.subject).toBe("Mathematics");
    expect(res.body.month).toMatch(/^\d{4}-\d{2}$/);
    expect(typeof res.body.days).toBe("object");
  });

  it("rejects an unknown subject", async () => {
    const res = await call(attendance, { subject: "Astrology" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_subject");
  });

  it("rejects a malformed month", async () => {
    const res = await call(attendance, { subject: "Mathematics", month: "2026-13" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_month");
  });
});

describe("GET /api/marks", () => {
  it("returns all subjects and the overall grade", async () => {
    const res = await call(marks);
    expect(res.status).toBe(200);
    expect(res.body.subjects).toHaveLength(6);
    expect(res.body.overall.avg).toBe(80);
    expect(res.body.overall.grade.letter).toBe("B+");
  });
});

describe("GET /api/assignments", () => {
  it("computes pending and overdue counts", async () => {
    const res = await call(assignments);
    expect(res.status).toBe(200);
    expect(res.body.assignments).toHaveLength(6);
    expect(res.body.pending).toBe(4);
    expect(res.body.overdue).toBe(1);
  });
});

describe("GET /api/projects", () => {
  it("returns the three demo projects", async () => {
    const res = await call(projects);
    expect(res.status).toBe(200);
    expect(res.body.projects).toHaveLength(3);
    expect(res.body.projects[0].name).toBe("AI Study Assistant");
  });
});

function postRequest(body) {
  return { method: "POST", query: new URLSearchParams(), json: async () => body };
}

function getRequest() {
  return { method: "GET", query: new URLSearchParams() };
}

async function callRaw(mod, req) {
  const response = await mod.handler(req, context);
  return { status: response.status, body: JSON.parse(response.body) };
}

describe("POST /api/grievances", () => {
  it("stores an anonymous grievance", async () => {
    const res = await callRaw(grievances, postRequest({ text: "The projector in B-204 is broken.", category: "Infrastructure", severity: "medium" }));
    expect(res.status).toBe(201);
    expect(res.body.grievance.anonymous).toBe(true);
    expect(res.body.grievance.category).toBe("Infrastructure");
    expect(res.body.grievance.id).toMatch(/^gr/);
  });

  it("rejects a text that is too short", async () => {
    const res = await callRaw(grievances, postRequest({ text: "hi" }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_text");
  });

  it("lists stored grievances", async () => {
    const res = await callRaw(grievances, getRequest());
    expect(res.status).toBe(200);
    expect(res.body.grievances.length).toBeGreaterThanOrEqual(1);
  });
});

describe("POST /api/submissions", () => {
  const PDF_B64 = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF").toString("base64");
  const studentToken = () => signToken({ sub: "1NH23CS294", role: findAccount("1NH23CS294").role });

  function subReq(body, key = "submit-key-" + Math.random().toString(36).slice(2, 12), token = studentToken()) {
    return { method: "POST", query: new URLSearchParams(), headers: { authorization: "Bearer " + token, "idempotency-key": key }, json: async () => body };
  }

  it("requires authentication", async () => {
    const res = await callRaw(submissions, { method: "POST", query: new URLSearchParams(), headers: {}, json: async () => ({}) });
    expect(res.status).toBe(401);
  });

  it("stores a PDF submission with a timestamped receipt", async () => {
    const res = await callRaw(submissions, subReq({ assignmentId: "a1", title: "Linear Algebra", subject: "Mathematics", fileName: "solutions.pdf", fileBase64: PDF_B64, teacher: "Dr. Priya Nair" }));
    expect(res.status).toBe(201);
    expect(res.body.submission.status).toBe("submitted");
    expect(res.body.submission.fileName).toBe("solutions.pdf");
    expect(res.body.submission.submittedAt).toBeTruthy();
    expect(res.body.submission.usn).toBe("1NH23CS294");
    expect(res.body.receipt.receiptId).toBeTruthy();
    expect(res.body.receipt.fileUrl).toBe("/api/files/" + res.body.submission.fileId);
    // no public blob URL leaks
    expect(JSON.stringify(res.body)).not.toMatch(/blob\.core\.windows\.net/);
  });

  it("is idempotent: retrying with the same key does not duplicate", async () => {
    const key = "retry-key-" + Date.now();
    const body = { assignmentId: "a1", title: "Retry", subject: "Mathematics", fileName: "r.pdf", fileBase64: PDF_B64 };
    const first = await callRaw(submissions, subReq(body, key));
    const second = await callRaw(submissions, subReq(body, key));
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(second.body.submission.id).toBe(first.body.submission.id);
  });

  it("rejects non-PDF files", async () => {
    const res = await callRaw(submissions, subReq({ title: "x", fileName: "notes.docx", fileBase64: PDF_B64 }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_file");
  });

  it("rejects a PDF name without real PDF content", async () => {
    const res = await callRaw(submissions, subReq({ title: "x", fileName: "notes.pdf", fileBase64: Buffer.from("not a pdf").toString("base64") }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_file");
  });

  it("rejects a missing PDF", async () => {
    const res = await callRaw(submissions, subReq({ title: "x", fileName: "notes.pdf" }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_file");
  });

  it("errors carry a request id for support and logs", async () => {
    const res = await callRaw(submissions, { method: "POST", query: new URLSearchParams(), headers: {}, json: async () => ({}) });
    expect(res.status).toBe(401);
    expect(res.body.error.requestId).toMatch(/^req_/);
  });
});

describe("response headers", () => {
  it("sets JSON content type and CORS", async () => {
    const res = await call(health);
    expect(res.headers["content-type"]).toContain("application/json");
    expect(res.headers["access-control-allow-origin"]).toBe(
      process.env.EDUPULSE_ALLOWED_ORIGIN || "*"
    );
  });
});
