import { describe, it, expect } from "vitest";
import seedModule from "../src/lib/seed.js";
import stats from "../src/lib/stats.js";

const { buildSeed } = seedModule;
const {
  subjectStats,
  overallAttendance,
  gradeOf,
  buildSummary,
  buildAttendanceView,
  buildAssignmentsView
} = stats;

const NOW = new Date(2026, 11, 5, 18, 30, 0); // 5 Dec 2026, local time
const data = buildSeed(NOW);

describe("seed", () => {
  it("is deterministic for a fixed date", () => {
    expect(JSON.stringify(buildSeed(NOW))).toBe(JSON.stringify(data));
  });

  it("generates 61 days of attendance per subject", () => {
    for (const subject of data.subjects) {
      const statuses = Object.values(data.attendance[subject]);
      expect(statuses).toHaveLength(61);
      expect(statuses.every((s) => ["P", "L", "A"].includes(s))).toBe(true);
    }
  });
});

describe("attendance stats", () => {
  // Canonical policy (see lib/academics.js ATTENDANCE_POLICY):
  // Late counts as attended. Approved medical leave counts as attended.
  // Cancelled classes are excluded. Rate = attended / (attended + absent).
  it("counts each status and applies the canonical attendance policy", () => {
    const s = subjectStats(data.attendance, "Mathematics", NOW);
    expect(s.present + s.late + s.medical + s.absent).toBe(s.total);
    expect(s.attended).toBe(s.present + s.late + s.medical);
    expect(s.held).toBe(s.attended + s.absent);
    const expected = Math.round((100 * s.attended) / s.held);
    expect(s.rate).toBe(expected);
  });

  it("excludes cancelled classes from the rate and totals", () => {
    const s = subjectStats(
      { Mathematics: { "2026-12-01": "P", "2026-12-02": "C", "2026-12-03": "A" } },
      "Mathematics",
      NOW
    );
    expect(s.total).toBe(2);
    expect(s.cancelled).toBe(1);
    expect(s.rate).toBe(50);
  });

  it("counts approved medical leave as attended", () => {
    const s = subjectStats(
      { Mathematics: { "2026-12-01": "P", "2026-12-02": "ML", "2026-12-03": "A" } },
      "Mathematics",
      NOW
    );
    expect(s.medical).toBe(1);
    expect(s.attended).toBe(2);
    expect(s.rate).toBe(67);
  });

  it("totals correctly across subjects", () => {
    const overall = overallAttendance(data.attendance, data.subjects, NOW);
    const sum = data.subjects.reduce(
      (acc, subject) => {
        const s = subjectStats(data.attendance, subject, NOW);
        acc.present += s.present;
        acc.late += s.late;
        acc.medical += s.medical;
        acc.absent += s.absent;
        acc.total += s.total;
        return acc;
      },
      { present: 0, late: 0, medical: 0, absent: 0, total: 0 }
    );

    const attended = sum.present + sum.late + sum.medical;
    expect(overall).toMatchObject({
      ...sum,
      attended,
      held: attended + sum.absent,
      rate: Math.round((100 * attended) / (attended + sum.absent))
    });
  });
});

describe("grades", () => {
  it.each([
    [97, "A+"],
    [96, "A"],
    [90, "A"],
    [89, "A-"],
    [83, "A-"],
    [82, "B+"],
    [80, "B+"],
    [79, "B"],
    [70, "B"],
    [69, "B-"],
    [60, "B-"],
    [59, "C+"],
    [50, "C+"],
    [49, "C"],
    [40, "C"],
    [39, "F"]
  ])("maps %i to %s", (pct, letter) => {
    expect(gradeOf(pct).letter).toBe(letter);
  });
});

describe("summary", () => {
  it("matches the demo dashboard numbers", () => {
    const summary = buildSummary(data, NOW);
    expect(summary.user.name).toBe("Vignesh V");
    expect(summary.assignments.pending).toBe(4);
    expect(summary.assignments.overdue).toBe(1);
    expect(summary.projects.active).toBe(1);
    expect(summary.projects.avgProgress).toBe(65);
    expect(summary.trend).toHaveLength(30);
  });
});

describe("views", () => {
  it("filters attendance to the requested month", () => {
    const view = buildAttendanceView(
      data,
      { subject: "Mathematics", month: "2026-12" },
      NOW
    );
    expect(view.days["2026-12-01"]).toBeDefined();
    expect(Object.keys(view.days).every((key) => key.startsWith("2026-12-"))).toBe(true);
    expect(view.stats.total).toBeGreaterThan(0);
  });

  it("marks overdue assignments", () => {
    const view = buildAssignmentsView(data, NOW);
    const a1 = view.assignments.find((a) => a.id === "a1");
    expect(a1.effectiveStatus).toBe("overdue");
  });
});
