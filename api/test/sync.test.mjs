import { describe, it, expect } from "vitest";
import { runSync, matchAssignment } from "../src/lib/sync.js";

const SUBJECTS = ["Mathematics", "Physics"];
function baseState(inbox) {
  return {
    subjects: SUBJECTS,
    assignments: [
      { id: "a1", title: "Linear Algebra Problem Set", subject: "Mathematics", due: "2026-12-01", status: "pending" },
      { id: "a2", title: "Physics Lab", subject: "Physics", due: "2026-12-05", status: "pending" }
    ],
    exams: [],
    syncInbox: inbox
  };
}

describe("matchAssignment", () => {
  it("matches by title words and subject", () => {
    const a = matchAssignment("Linear Algebra problem set due 2026-12-10", baseState([]).assignments);
    expect(a.id).toBe("a1");
  });
});

describe("runSync", () => {
  it("applies a deadline change and records old value, new value and source", () => {
    const state = baseState([{ id: "s1", source: "LMS", text: "Linear Algebra problem set due 2026-12-10.", received: "2026-12-05", processed: false }]);
    const r = runSync(state);
    expect(r.applied).toBe(1);
    expect(r.assignments.find((a) => a.id === "a1").due).toBe("2026-12-10");
    const change = r.log.find((l) => l.kind === "deadline");
    expect(change.before).toBe("2026-12-01");
    expect(change.after).toBe("2026-12-10");
    expect(change.source).toBe("LMS");
    expect(r.syncInbox.find((x) => x.id === "s1").processed).toBe(true);
  });

  it("no-op when the deadline is unchanged", () => {
    const state = baseState([{ id: "s1", source: "LMS", text: "Linear Algebra problem set due 2026-12-01.", received: "2026-12-05", processed: false }]);
    const r = runSync(state);
    expect(r.applied).toBe(0);
    expect(r.log.some((l) => l.kind === "noop")).toBe(true);
  });

  it("adds a scheduled exam for a known subject", () => {
    const state = baseState([{ id: "s1", source: "Office", text: "Physics exam on 2026-12-20.", received: "2026-12-05", processed: false }]);
    const r = runSync(state);
    expect(r.applied).toBe(1);
    expect(r.exams[0].subject).toBe("Physics");
    expect(r.exams[0].date).toBe("2026-12-20");
  });

  it("flags a CONFLICT when two pending items propose different dates for the same assignment", () => {
    const state = baseState([
      { id: "s1", source: "LMS", text: "Linear Algebra problem set due 2026-12-10.", received: "2026-12-05", processed: false },
      { id: "s2", source: "Email", text: "Linear Algebra problem set due 2026-12-12.", received: "2026-12-05", processed: false }
    ]);
    const r = runSync(state);
    expect(r.conflicts.length).toBe(1);
    expect(r.conflicts[0].kind).toBe("deadline_conflict");
    expect(r.conflicts[0].assignmentId).toBe("a1");
    expect(r.conflicts[0].proposals.length).toBe(2);
    // nothing auto-applied for the conflicted assignment
    expect(r.assignments.find((a) => a.id === "a1").due).toBe("2026-12-01");
    expect(r.applied).toBe(0);
    // conflicted items are NOT marked processed; they need review
    expect(r.syncInbox.find((x) => x.id === "s1").processed).toBe(false);
    expect(r.syncInbox.find((x) => x.id === "s2").processed).toBe(false);
  });

  it("two sources proposing the SAME date are not a conflict", () => {
    const state = baseState([
      { id: "s1", source: "LMS", text: "Linear Algebra problem set due 2026-12-10.", received: "2026-12-05", processed: false },
      { id: "s2", source: "Email", text: "Linear Algebra problem set due 2026-12-10.", received: "2026-12-05", processed: false }
    ]);
    const r = runSync(state);
    expect(r.conflicts.length).toBe(0);
    expect(r.assignments.find((a) => a.id === "a1").due).toBe("2026-12-10");
  });

  it("ignores already-processed items", () => {
    const state = baseState([{ id: "s1", source: "LMS", text: "Linear Algebra problem set due 2026-12-10.", received: "2026-12-05", processed: true }]);
    const r = runSync(state);
    expect(r.applied).toBe(0);
    expect(r.conflicts.length).toBe(0);
  });

  it("conflict in one assignment does not block another assignment", () => {
    const state = baseState([
      { id: "s1", source: "LMS", text: "Linear Algebra problem set due 2026-12-10.", received: "2026-12-05", processed: false },
      { id: "s2", source: "Email", text: "Linear Algebra problem set due 2026-12-12.", received: "2026-12-05", processed: false },
      { id: "s3", source: "LMS", text: "Physics lab due 2026-12-09.", received: "2026-12-05", processed: false }
    ]);
    const r = runSync(state);
    expect(r.conflicts.length).toBe(1);
    expect(r.assignments.find((a) => a.id === "a2").due).toBe("2026-12-09");
    expect(r.applied).toBe(1);
  });
});
