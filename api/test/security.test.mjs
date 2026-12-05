import { describe, it, expect } from "vitest";
import authFn from "../src/functions/auth.js";
import corrections from "../src/functions/corrections.js";
import auditFn from "../src/functions/audit.js";
import eligibility from "../src/functions/eligibility.js";
import attendanceAdmin from "../src/functions/attendance-admin.js";

const context = { log() {}, warn() {}, error() {} };

function req({ method = "GET", headers = {}, body, params = {}, query = {} } = {}) {
  return {
    method,
    headers,
    params,
    query: new URLSearchParams(query),
    json: async () => body
  };
}

async function call(mod, request) {
  const response = await mod(request, context);
  return { status: response.status, body: JSON.parse(response.body) };
}

async function login(usn, password = "Demo@1234") {
  const res = await call(authFn.login, req({ method: "POST", body: { usn, password } }));
  return res;
}

function bearer(token) {
  return { authorization: "Bearer " + token };
}

describe("identity", () => {
  it("logs in each demo account with its role", async () => {
    for (const [usn, role] of [["1NH23CS294", "student"], ["FAC001", "faculty"], ["STAFF01", "staff"]]) {
      const res = await login(usn);
      expect(res.status).toBe(200);
      expect(res.body.user.role).toBe(role);
      expect(res.body.token).toBeTruthy();
    }
  });

  it("rejects a wrong password", async () => {
    const res = await login("1NH23CS294", "not-the-password");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("invalid_credentials");
  });

  it("rejects an unknown USN", async () => {
    const res = await login("UNKNOWN1");
    expect(res.status).toBe(401);
  });

  it("returns the signed-in user for /auth/me", async () => {
    const { body } = await login("FAC001");
    const res = await call(authFn.me, req({ headers: bearer(body.token) }));
    expect(res.status).toBe(200);
    expect(res.body.user.usn).toBe("FAC001");
    expect(res.body.user.subjects).toEqual(["Mathematics"]);
  });

  it("rejects requests without a token", async () => {
    const res = await call(authFn.me, req());
    expect(res.status).toBe(401);
  });

  it("rejects a tampered token", async () => {
    const { body } = await login("1NH23CS294");
    const tampered = body.token.slice(0, -3) + "abc";
    const res = await call(authFn.me, req({ headers: bearer(tampered) }));
    expect(res.status).toBe(401);
  });
});

describe("authorization boundaries", () => {
  it("students cannot make faculty decisions", async () => {
    const { body } = await login("1NH23CS294");
    const res = await call(corrections.decide, req({ method: "POST", headers: bearer(body.token), params: { id: "cr1" }, body: { decision: "approve" } }));
    expect(res.status).toBe(403);
  });

  it("faculty cannot create student correction requests", async () => {
    const { body } = await login("FAC001");
    const res = await call(corrections.create, req({ method: "POST", headers: bearer(body.token), body: { subject: "Mathematics", date: "2026-11-20", reason: "testing" } }));
    expect(res.status).toBe(403);
  });

  it("faculty can only decide corrections for their own subjects", async () => {
    const student = (await login("1NH23CS294")).body;
    const created = await call(corrections.create, req({
      method: "POST",
      headers: Object.assign({ "idempotency-key": "own-subject-" + Date.now() }, bearer(student.token)),
      body: { subject: "Mathematics", date: "2026-11-21", reason: "I was present in class" }
    }));
    expect(created.status).toBe(201);
    const id = created.body.correction.id;

    const otherFaculty = (await login("FAC002")).body;
    const denied = await call(corrections.decide, req({ method: "POST", headers: bearer(otherFaculty.token), params: { id }, body: { decision: "approve" } }));
    expect(denied.status).toBe(403);
  });

  it("students only see their own corrections", async () => {
    const student = (await login("1NH23CS294")).body;
    const res = await call(corrections.list, req({ headers: bearer(student.token) }));
    expect(res.status).toBe(200);
    expect(res.body.corrections.every(c => c.student === "1NH23CS294")).toBe(true);
  });
});

describe("reliable writes: idempotency", () => {
  it("a double click with the same key creates one correction", async () => {
    const student = (await login("1NH23CS294")).body;
    const key = "double-click-" + Date.now();
    const countBefore = (await call(corrections.list, req({ headers: bearer(student.token) }))).body.corrections.length;
    const first = await call(corrections.create, req({ method: "POST", headers: Object.assign({ "idempotency-key": key }, bearer(student.token)), body: { subject: "Mathematics", date: "2026-11-22", reason: "mark was wrong" } }));
    const second = await call(corrections.create, req({ method: "POST", headers: Object.assign({ "idempotency-key": key }, bearer(student.token)), body: { subject: "Mathematics", date: "2026-11-22", reason: "mark was wrong" } }));
    const countAfter = (await call(corrections.list, req({ headers: bearer(student.token) }))).body.corrections.length;
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(first.body.correction.id).toBe(second.body.correction.id);
    expect(countAfter - countBefore).toBe(1);
  });

  it("requires an idempotency key", async () => {
    const student = (await login("1NH23CS294")).body;
    const res = await call(corrections.create, req({ method: "POST", headers: bearer(student.token), body: { subject: "Mathematics", date: "2026-11-23", reason: "no key here" } }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("missing_idempotency_key");
  });
});

describe("verified workflow: correction approval", () => {
  it("approves a correction: attendance updated once and audited", async () => {
    const student = (await login("1NH23CS294")).body;
    const faculty = (await login("FAC001")).body;
    const date = "2026-11-24";

    // faculty marks the student absent first
    const marked = await call(attendanceAdmin.mark, req({
      method: "POST",
      headers: bearer(faculty.token),
      body: { student: "1NH23CS294", subject: "Mathematics", date, status: "A" }
    }));
    expect(marked.status).toBe(200);
    expect(marked.body.after).toBe("A");

    const created = await call(corrections.create, req({
      method: "POST",
      headers: Object.assign({ "idempotency-key": "approve-" + Date.now() }, bearer(student.token)),
      body: { subject: "Mathematics", date, reason: "I attended but was marked absent", requestedStatus: "P" }
    }));
    expect(created.status).toBe(201);
    const id = created.body.correction.id;

    const key = "decision-" + Date.now();
    const approved = await call(corrections.decide, req({ method: "POST", headers: Object.assign({ "idempotency-key": key }, bearer(faculty.token)), params: { id }, body: { decision: "approve" } }));
    expect(approved.status).toBe(200);
    expect(approved.body.attendanceBefore).toBe("A");
    expect(approved.body.attendanceAfter).toBe("P");

    const status = await call(attendanceAdmin.status, req({ headers: bearer(student.token), query: { subject: "Mathematics", date } }));
    expect(status.body.status).toBe("P");

    // replay must not apply anything twice
    const replay = await call(corrections.decide, req({ method: "POST", headers: Object.assign({ "idempotency-key": key }, bearer(faculty.token)), params: { id }, body: { decision: "approve" } }));
    expect(replay.body.correction.decidedAt).toBe(approved.body.correction.decidedAt);

    const entries = (await call(auditFn.handler, req({ headers: bearer(student.token) }))).body.entries;
    const audited = entries.filter(e => e.entityId === id && e.action === "correction_approved");
    expect(audited.length).toBe(1);
    expect(audited[0].actor).toBe("FAC001");
  });

  it("students can only read their own audit history", async () => {
    const student = (await login("1NH23CS294")).body;
    const res = await call(auditFn.handler, req({ headers: bearer(student.token) }));
    expect(res.status).toBe(200);
    expect(res.body.entries.every(e => e.subject === "1NH23CS294")).toBe(true);
  });
});

describe("centralized academic calculations", () => {
  it("eligibility uses the shared rules and needs a session", async () => {
    const noAuth = await call(eligibility.handler, req());
    expect(noAuth.status).toBe(401);

    const student = (await login("1NH23CS294")).body;
    const res = await call(eligibility.handler, req({ headers: bearer(student.token) }));
    expect(res.status).toBe(200);
    expect(res.body.checks.map(c => c.key)).toContain("attendance");
    expect(res.body.checks.map(c => c.key)).toContain("cgpa");
    expect(typeof res.body.attendance.rate).toBe("number");
    expect(typeof res.body.sgpa).toBe("number");
  });
});
