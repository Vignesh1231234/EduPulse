import { describe, it, expect } from "vitest";
import health from "../src/functions/health.js";
import me from "../src/functions/me.js";
import summary from "../src/functions/summary.js";
import attendance from "../src/functions/attendance.js";
import marks from "../src/functions/marks.js";
import assignments from "../src/functions/assignments.js";
import projects from "../src/functions/projects.js";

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
    expect(res.body.user.name).toBe("Aarav Sharma");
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

describe("response headers", () => {
  it("sets JSON content type and CORS", async () => {
    const res = await call(health);
    expect(res.headers["content-type"]).toContain("application/json");
    expect(res.headers["access-control-allow-origin"]).toBe(
      process.env.EDUPULSE_ALLOWED_ORIGIN || "*"
    );
  });
});
