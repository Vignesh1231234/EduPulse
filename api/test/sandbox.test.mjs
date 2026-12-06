import { describe, it, expect } from "vitest";
import authFn from "../src/functions/auth.js";
import submissions from "../src/functions/submissions.js";
import files from "../src/functions/files.js";
import sandbox from "../src/functions/sandbox.js";

const context = { log() {}, warn() {}, error() {} };
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF").toString("base64");

function req({ method = "GET", headers = {}, body, params = {}, query = {} } = {}) {
  return { method, headers, params, query: new URLSearchParams(query), json: async () => body };
}

async function call(mod, request = req()) {
  const fn = typeof mod === "function" ? mod : mod.handler;
  const response = await fn(request, context);
  const isJson = String(response.headers["content-type"] || "").includes("json");
  return { status: response.status, headers: response.headers, body: isJson ? JSON.parse(response.body) : response.body };
}

async function login(usn, password) {
  const res = await call(authFn.login, req({ method: "POST", body: { usn, password } }));
  expect(res.status).toBe(200);
  return res.body;
}

function bearer(token) { return { authorization: "Bearer " + token }; }

function subReq(token, key, { title = "Sandbox HW", subject = "Mathematics", fileName = "sandbox.pdf" } = {}) {
  return req({
    method: "POST",
    headers: Object.assign({ "idempotency-key": key }, bearer(token)),
    body: { assignmentId: "a1", title, subject, fileName, fileBase64: PDF, teacher: "Sandbox Teacher" }
  });
}

describe("sandbox: disposable accounts", () => {
  it("signs in the sandbox student and teacher", async () => {
    const student = await login("SBX-STU01", "Sandbox@1234");
    const teacher = await login("SBX-FAC01", "Sandbox@1234");
    expect(student.user.role).toBe("student");
    expect(student.user.sandbox).toBe(true);
    expect(teacher.user.role).toBe("faculty");
  });

  it("submission survives a refresh and a retry does not duplicate", async () => {
    const { token } = await login("SBX-STU01", "Sandbox@1234");
    const key = "sandbox-retry-" + Date.now();
    const first = await call(submissions, subReq(token, key));
    expect(first.status).toBe(201);
    const id = first.body.submission.id;

    // retry the same request (same idempotency key)
    const retry = await call(submissions, subReq(token, key));
    expect(retry.status).toBe(201);
    expect(retry.body.submission.id).toBe(id);

    // "refresh": read it back from the server
    const list = await call(submissions, req({ headers: bearer(token) }));
    const mine = list.body.submissions.filter((s) => s.id === id);
    expect(mine).toHaveLength(1);
    expect(mine[0].receiptId).toBeTruthy();
    expect(mine[0].submittedAt).toBeTruthy();
    // never a public blob URL
    expect(JSON.stringify(mine[0])).not.toMatch(/blob\.core\.windows\.net/);
  });

  it("students only see their own submissions", async () => {
    const sandboxStudent = await login("SBX-STU01", "Sandbox@1234");
    const otherStudent = await login("1NH23CS294", "Demo@1234");

    const created = await call(submissions, subReq(otherStudent.token, "isolation-" + Date.now(), { title: "Other student HW" }));
    expect(created.status).toBe(201);
    const otherId = created.body.submission.id;

    const sandboxList = await call(submissions, req({ headers: bearer(sandboxStudent.token) }));
    expect(sandboxList.body.submissions.some((s) => s.id === otherId)).toBe(false);

    const otherList = await call(submissions, req({ headers: bearer(otherStudent.token) }));
    expect(otherList.body.submissions.some((s) => s.id === otherId)).toBe(true);
  });

  it("file uploads are private: owner and subject teacher only", async () => {
    const student = await login("SBX-STU01", "Sandbox@1234");
    const teacher = await login("SBX-FAC01", "Sandbox@1234");
    const other = await login("1NH23CS294", "Demo@1234");

    const up = await call(files, req({
      method: "POST",
      headers: bearer(student.token),
      body: { fileName: "cert.pdf", fileBase64: PDF, kind: "certificate", subject: "Mathematics" }
    }));
    expect(up.status).toBe(201);
    const id = up.body.file.id;

    expect((await call(files, req({ headers: bearer(student.token), params: { id } }))).status).toBe(200);
    expect((await call(files, req({ headers: bearer(teacher.token), params: { id } }))).status).toBe(200);
    expect((await call(files, req({ headers: bearer(other.token), params: { id } }))).status).toBe(403);
    expect((await call(files, req({ params: { id } }))).status).toBe(401);
  });

  it("teacher grades a sandbox submission; a student cannot", async () => {
    const student = await login("SBX-STU01", "Sandbox@1234");
    const teacher = await login("SBX-FAC01", "Sandbox@1234");
    const created = await call(submissions, subReq(student.token, "grade-" + Date.now(), { title: "Gradable HW" }));
    const id = created.body.submission.id;

    const forbidden = await call(submissions, req({
      method: "POST", headers: Object.assign({ "idempotency-key": "sg-" + Date.now() }, bearer(student.token)),
      params: { id }, body: { review: "approved" }
    }));
    expect(forbidden.status).toBe(403);

    const graded = await call(submissions, req({
      method: "POST", headers: Object.assign({ "idempotency-key": "tg-" + Date.now() }, bearer(teacher.token)),
      params: { id }, body: { review: "needs_revision", feedback: "Recheck Q3" }
    }));
    expect(graded.status).toBe(200);
    expect(graded.body.submission.review).toBe("needs_revision");
    expect(graded.body.submission.feedback).toBe("Recheck Q3");
  });

  it("student-to-teacher isolation: a teacher only sees and grades their own subject", async () => {
    const student = await login("SBX-STU01", "Sandbox@1234");
    const mathTeacher = await login("SBX-FAC01", "Sandbox@1234"); // teaches Mathematics

    const created = await call(submissions, subReq(student.token, "iso-cs-" + Date.now(), { title: "CS isolation HW", subject: "Computer Science" }));
    const id = created.body.submission.id;

    // not in the Mathematics teacher's list
    const list = await call(submissions, req({ headers: bearer(mathTeacher.token) }));
    expect(list.body.submissions.some((s) => s.id === id)).toBe(false);

    // and cannot be graded by them
    const grade = await call(submissions, req({
      method: "POST",
      headers: Object.assign({ "idempotency-key": "iso-grade-" + Date.now() }, bearer(mathTeacher.token)),
      params: { id }, body: { review: "approved" }
    }));
    expect(grade.status).toBe(403);

    // the student cannot grade their own submission either
    const selfGrade = await call(submissions, req({
      method: "POST",
      headers: Object.assign({ "idempotency-key": "iso-self-" + Date.now() }, bearer(student.token)),
      params: { id }, body: { review: "approved" }
    }));
    expect(selfGrade.status).toBe(403);
  });

  it("resets the sandbox and restores the baseline", async () => {
    const student = await login("SBX-STU01", "Sandbox@1234");
    const reset = await call(sandbox, req({ method: "POST", headers: bearer(student.token) }));
    expect(reset.status).toBe(200);
    expect(reset.body.reset).toBe(true);

    const list = await call(submissions, req({ headers: bearer(student.token) }));
    expect(list.body.submissions).toHaveLength(0);
  });

  it("a non-sandbox student cannot reset the sandbox", async () => {
    const other = await login("1NH23CS294", "Demo@1234");
    const reset = await call(sandbox, req({ method: "POST", headers: bearer(other.token) }));
    expect(reset.status).toBe(403);
  });
});
