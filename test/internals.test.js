/* Internal-marks math: missing results, exemptions, rounding boundaries and a
 * teacher correction that changes the total. Pure functions from js/data.js. */
"use strict";

global.window = global;
try { require("../js/data.js"); } catch (err) { /* localStorage warnings only */ }

let passed = 0;
const failures = [];
function assert(name, condition, detail) {
  if (condition) { passed++; console.log("PASS · " + name); }
  else { failures.push(name); console.log("FAIL · " + name + (detail ? " · " + detail : "")); }
}
const comp = (o) => Object.assign({ id: "x", name: "C", max: 20, weight: 10, status: "published", score: 10 }, o);

// --- missing results: provisional, normalised over available weight ---
const missing = Edu.internalTotal([
  comp({ id: "a", max: 20, score: 10, weight: 50 }),
  comp({ id: "b", name: "IA-2", max: 20, score: null, weight: 50, status: "pending" })
]);
assert("missing result marks the total provisional", missing.provisional === true);
assert("missing result is not counted", missing.pendingWeight === 50 && missing.countedWeight === 50, JSON.stringify(missing));
assert("percentage is against available weight", missing.percentage === 25, String(missing.percentage));
assert("received percentage is against weight marked", missing.receivedPercentage === 50, String(missing.receivedPercentage));
assert("pending component names are reported", missing.pendingNames.join(",") === "IA-2");

// --- exemptions: removed from earned AND total weight ---
const exempt = Edu.internalTotal([
  comp({ id: "a", max: 20, score: 10, weight: 50 }),
  comp({ id: "b", weight: 50, status: "exempt", score: null })
]);
assert("exempt component adds no weight", exempt.exemptWeight === 50 && exempt.availableWeight === 50, JSON.stringify(exempt));
assert("exemption is re-normalised (25/50 = 50%)", exempt.percentage === 50, String(exempt.percentage));
assert("exemption is not provisional", exempt.provisional === false);

// --- absent counts as attempted 0, zero counts as scored ---
const absent = Edu.internalTotal([comp({ max: 20, score: 15, weight: 50, status: "absent" })]);
assert("absent contributes 0", absent.earned === 0 && absent.lines[0].effectiveScore === 0);
assert("absent still counts its weight", absent.countedWeight === 50);
const zero = Edu.internalTotal([comp({ max: 20, score: 0, weight: 50, status: "zero" })]);
assert("zero counts as a scored component", zero.countedWeight === 50 && zero.earned === 0);
assert("zero is not treated as missing", zero.provisional === false);

// --- rounding boundaries (half-up to 2 decimals) ---
const boundary = Edu.internalTotal([comp({ max: 1000, score: 201, weight: 5 })]);
assert("1.005 rounds half-up to 1.01", boundary.lines[0].contribution === 1.01, String(boundary.lines[0].contribution));
const third = Edu.internalTotal([comp({ max: 3, score: 1, weight: 10 })]);
assert("1/3 × 10 rounds to 3.33", third.lines[0].contribution === 3.33, String(third.lines[0].contribution));
const exactHalf = Edu.internalTotal([comp({ max: 8, score: 5, weight: 4 })]);
assert("2.5 stays 2.5", exactHalf.lines[0].contribution === 2.5, String(exactHalf.lines[0].contribution));

// --- a teacher correction changes the total ---
const before = Edu.internalTotal([comp({ max: 20, score: 12, weight: 50 }), comp({ id: "b", max: 20, score: 12, weight: 50 })]);
const corrected = [comp({ max: 20, score: 16, weight: 50 }), comp({ id: "b", max: 20, score: 12, weight: 50 })];
const after = Edu.internalTotal(corrected);
assert("correction changes the earned total", after.earned > before.earned, before.earned + " -> " + after.earned);
assert("correction changes the percentage", after.percentage > before.percentage, before.percentage + " -> " + after.percentage);
assert("correction is reproducible from the screen", after.percentage === Edu.round2((after.earned / after.availableWeight) * 100));

// --- every seeded subject: weights sum to 100 and the total is reproducible ---
Edu.SUBJECTS.forEach(function (sub) {
  const comps = Edu.internals[sub];
  const weights = comps.reduce((n, c) => n + c.weight, 0);
  const calc = Edu.internalTotal(comps);
  assert("seed " + sub + ": weights sum to 100", weights === 100, String(weights));
  assert("seed " + sub + ": percentage reproduces from earned/available",
    calc.percentage === Edu.round2((calc.earned / calc.availableWeight) * 100),
    calc.percentage + " vs " + (calc.earned + "/" + calc.availableWeight));
});

// --- seeded states: one pending, one exempt, one absent, one zero ---
assert("Chemistry has a pending IA-3", Edu.internalTotal(Edu.internals.Chemistry).provisional === true);
assert("English lab is exempt", Edu.internalTotal(Edu.internals.English).exemptWeight === 30);
assert("History assignment is absent", Edu.internals.History.some((c) => c.status === "absent"));
assert("Physics IA-2 is zero", Edu.internals.Physics.some((c) => c.status === "zero"));

console.log("\n" + (failures.length ? failures.length + " FAILED" : "ALL TESTS PASSED") + " (" + passed + " passed)");
if (failures.length) process.exit(1);
