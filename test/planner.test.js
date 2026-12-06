/* Regression tests for the timetable / attendance planner helpers in js/data.js.
 * Pure functions: no browser needed. */
"use strict";

global.window = global;
try { require("../js/data.js"); } catch (err) { /* localStorage warnings only */ }

let passed = 0;
const failures = [];

function assert(name, condition, detail) {
  if (condition) { passed++; console.log("PASS · " + name); }
  else { failures.push(name + (detail ? " (" + detail + ")" : "")); console.log("FAIL · " + name + (detail ? " · " + detail : "")); }
}

// --- next class ---
const monday = new Date(2026, 11, 7, 8, 0, 0); // Mon 7 Dec 2026, 08:00
const morning = Edu.nextClass(monday);
assert("next class on Monday morning is the 09:00 Mathematics lecture",
  morning && morning.subject === "Mathematics" && morning.start === "09:00", JSON.stringify(morning));

const mondayNoon = new Date(2026, 11, 7, 12, 30, 0);
const afternoon = Edu.nextClass(mondayNoon);
assert("after 12:30 the next class is the 14:00 Computer Science lab",
  afternoon && afternoon.subject === "Computer Science" && afternoon.start === "14:00", JSON.stringify(afternoon));

const fridayEvening = new Date(2026, 11, 11, 18, 0, 0); // Fri 11 Dec 2026, 18:00
const nextWeek = Edu.nextClass(fridayEvening);
assert("Friday evening rolls over to next week's class",
  nextWeek && nextWeek.day === 1 && nextWeek.date > "2026-12-11", JSON.stringify(nextWeek));

assert("a timetable-less day still finds the next class within 7 days",
  nextWeek && nextWeek.date <= "2026-12-19");

// --- classes between (planner horizon) ---
const horizon = Edu.classesBetween("2026-12-07", "2026-12-13");
assert("one week of classes matches the timetable size", horizon.length === Edu.timetable.length, horizon.length + " vs " + Edu.timetable.length);
assert("classes carry their date", horizon.every(function (c) { return /^\d{4}-\d{2}-\d{2}$/.test(c.date); }));

// --- attendance planner: never changes records ---
const before = JSON.stringify(Edu.att);
const math = Edu.attendancePlan("Mathematics", 75, 10);
assert("planner returns the recorded stats", math.recorded && math.recorded.held === Edu.subjectStats("Mathematics").held);
assert("planner can-miss is between 0 and upcoming", math.canMiss >= 0 && math.canMiss <= 10);
assert("planner must-attend is between 0 and upcoming", math.mustAttend >= 0 && math.mustAttend <= 10);
assert("planner never writes attendance", JSON.stringify(Edu.att) === before);

// can-miss must keep the rate at or above the threshold, one more would not
const up = 10;
const s = Edu.subjectStats("Mathematics");
const rateIfMiss = function (k) { const held = s.held + (up - k); return held > 0 ? Math.round(100 * s.attended / held) : 100; };
assert("can-miss is the largest k that stays >= 75%", rateIfMiss(math.canMiss) >= 75 && (math.canMiss === up || rateIfMiss(math.canMiss + 1) < 75),
  "canMiss=" + math.canMiss + " atK=" + rateIfMiss(math.canMiss) + " atK+1=" + rateIfMiss(math.canMiss + 1));

// must-attend is the smallest a that reaches the threshold
const rateIfAttend = function (a) { const held = s.held + up; return held > 0 ? Math.round(100 * (s.attended + a) / held) : 100; };
assert("must-attend is the smallest a that reaches 75%", rateIfAttend(math.mustAttend) >= 75 && (math.mustAttend === 0 || rateIfAttend(math.mustAttend - 1) < 75),
  "mustAttend=" + math.mustAttend + " atA=" + rateIfAttend(math.mustAttend));

// a student below the threshold with no upcoming classes cannot improve by missing
const cooling = Edu.attendancePlan("Mathematics", 75, 0);
assert("with no upcoming classes you can miss 0", cooling.canMiss === 0);

console.log("\n" + (failures.length ? failures.length + " FAILED" : "ALL TESTS PASSED") + " (" + passed + " passed)");
if (failures.length) process.exit(1);
