import { describe, it, expect } from "vitest";
import summaryFn from "../src/functions/summary.js";
import attendanceFn from "../src/functions/attendance.js";
import eligibilityFn from "../src/functions/eligibility.js";
import meFn from "../src/functions/me.js";
import authFn from "../src/functions/auth.js";
import academics from "../src/lib/academics.js";
import { SEMESTERS, PROGRAMME_CREDITS } from "../src/lib/seed.js";

const context = { log() {}, warn() {}, error() {} };

function req({ method = "GET", headers = {}, body, params = {}, query = {} } = {}) {
  return { method, headers, params, query: new URLSearchParams(query), json: async () => body };
}

async function call(mod, request = req()) {
  const fn = typeof mod === "function" ? mod : mod.handler;
  const response = await fn(request, context);
  return { status: response.status, body: JSON.parse(response.body) };
}

describe("cross-endpoint consistency", () => {
  it("uses ONE official CGPA/SGPA on the 10-point scale everywhere", async () => {
    const login = await call(authFn.login, req({ method: "POST", body: { usn: "1NH23CS294", password: "Demo@1234" } }));
    const token = login.body.token;

    const me = await call(meFn);
    const summary = await call(summaryFn);
    const eligibility = await call(eligibilityFn, req({ headers: { authorization: "Bearer " + token } }));

    const expected = academics.officialAcademics(SEMESTERS, PROGRAMME_CREDITS);
    expect(expected.cgpa).toBe(8.24);
    expect(expected.sgpa).toBe(8.61);
    expect(expected.creditsEarned).toBe(96);
    expect(expected.creditsTotal).toBe(120);
    expect(expected.scale).toBe("10-point");

    expect(me.body.academics).toEqual(expected);
    expect(summary.body.academics).toEqual(expected);
    expect(eligibility.body.academics).toEqual(expected);
    // the flat fields must agree too
    expect(eligibility.body.cgpa).toBe(expected.cgpa);
    expect(eligibility.body.sgpa).toBe(expected.sgpa);
    expect(eligibility.body.scale).toBe("10-point");
    // marks-only value is clearly separate and not called official
    expect(eligibility.body.sgpaFromMarks).not.toBe(expected.sgpa);
  });

  it("uses ONE attendance calculation across summary, attendance and eligibility", async () => {
    const login = await call(authFn.login, req({ method: "POST", body: { usn: "1NH23CS294", password: "Demo@1234" } }));
    const token = login.body.token;

    const summary = await call(summaryFn);
    const attendance = await call(attendanceFn, req({ query: { subject: "Mathematics" } }));
    const eligibility = await call(eligibilityFn, req({ headers: { authorization: "Bearer " + token } }));

    expect(summary.body.attendance.rate).toBe(attendance.body.overall.rate);
    expect(eligibility.body.attendance.rate).toBe(summary.body.attendance.rate);
    expect(eligibility.body.attendance).toEqual(summary.body.attendance);
    // the breakdown is reproducible from the visible counts
    const a = summary.body.attendance;
    expect(a.attended).toBe(a.present + a.late + a.medical);
    expect(a.held).toBe(a.attended + a.absent);
    expect(a.rate).toBe(Math.round((100 * a.attended) / a.held));
  });
});
