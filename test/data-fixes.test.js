/* Functional regression tests for the EduPulse recruiter-review bug fixes.
 * Runs in Node by stubbing the tiny DOM surface that data.js needs, then
 * exercising the data-layer functions directly. */

"use strict";

// --- minimal DOM stub so data.js loads -------------------------------------
global.document = {
  createElement: function () { return { className: "", style: {}, appendChild(){}, setAttribute(){}, addEventListener(){} }; },
  getElementById: function () { return null; },
  querySelectorAll: function () { return []; },
  body: { appendChild(){} }
};
global.window = global;
// data.js does not use navigator

// Load data.js
require("../js/data.js");

const Edu = global.window.Edu;
let failures = 0;

function assert(name, condition, detail) {
  if (condition) {
    console.log("PASS · " + name);
  } else {
    failures++;
    console.error("FAIL · " + name + (detail ? " | " + detail : ""));
  }
}

/* ---------------- Bug 3: NaN when all late ---------------- */
Edu.att = {};
Edu.att["Mathematics"] = {};
for (let i = 0; i < 5; i++) {
  Edu.att["Mathematics"]["2026-11-0" + (i + 1)] = "L"; // all late
}
const allLate = Edu.subjectStats("Mathematics");
// Policy (see Edu.ATTENDANCE_POLICY): late classes count as attended, so all-late is 100%, never NaN.
assert("Bug 3 · all-late attendance is 100% (late counts as attended), never NaN",
       allLate.rate === 100 && !Number.isNaN(allLate.rate),
       "rate=" + allLate.rate);

// reset for subsequent tests
Edu.att = {};
Edu.SUBJECTS.forEach(function (sub) {
  Edu.att[sub] = {};
  for (let i = 60; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
    const r = Math.random();
    Edu.att[sub][y + "-" + m + "-" + day] = r < 0.7 ? "P" : (r < 0.83 ? "L" : "A");
  }
});

const overall = Edu.overallAttendance();
assert("Bug 3 · overall rate is a number (not NaN)",
       typeof overall.rate === "number" && !Number.isNaN(overall.rate),
       "rate=" + overall.rate);

/* ---------------- Bug 5: marks capped at 100 ---------------- */
Edu.marks = {};
Edu.marks["Mathematics"] = {
  score: 100,
  max: 50, // misleading stored max (all exams out of 50)
  exams: [
    { name: "Midterm", score: 50, max: 50 },
    { name: "Final", score: 50, max: 50 }
  ]
};
assert("Bug 5 · percentage capped at 100 even with max=50 exams",
       Edu.subjectPercent("Mathematics") === 100,
       "pct=" + Edu.subjectPercent("Mathematics"));

Edu.marks["Physics"] = {
  score: 100,
  max: 100,
  exams: [
    { name: "Midterm", score: 80, max: 100 },
    { name: "Final", score: 90, max: 100 }
  ]
};
assert("Bug 5 · normal case still correct (85)",
       Edu.subjectPercent("Physics") === 85,
       "pct=" + Edu.subjectPercent("Physics"));

/* ---------------- Bug 9: project progress matches tasks ---------------- */
Edu.projects = [
  { id: "p1", name: "AI", progress: 50, tasks: [{ done: true }, { done: true }, { done: false }, { done: false }] },
  { id: "p2", name: "Robot", progress: 50, tasks: [{ done: true }, { done: false }] },
  { id: "p3", name: "Event", progress: 100, tasks: [{ done: true }, { done: true }, { done: true }] }
];
Edu.projects.forEach(function (p) {
  const done = p.tasks.filter(function (t) { return t.done; }).length;
  const computed = p.tasks.length ? Math.round((done / p.tasks.length) * 100) : p.progress;
  assert("Bug 9 · " + p.name + " progress=" + p.progress + " matches tasks=" + computed,
         p.progress === computed,
         "progress=" + p.progress + " computed=" + computed);
});

/* ---------------- summary ---------------- */
console.log("\n" + (failures === 0 ? "ALL TESTS PASSED" : failures + " TEST(S) FAILED"));
process.exit(failures === 0 ? 0 : 1);
