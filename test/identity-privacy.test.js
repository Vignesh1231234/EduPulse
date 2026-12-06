/* The date of birth verifies identity once and must never be persisted. */
"use strict";

const saved = {};
global.localStorage = {
  getItem: () => null,
  setItem: (k, v) => { saved[k] = v; },
  removeItem: () => {}
};
global.window = global;

require("../js/data.js");

let passed = 0;
const failures = [];
function assert(name, condition, detail) {
  if (condition) { passed++; console.log("PASS · " + name); }
  else { failures.push(name); console.log("FAIL · " + name + (detail ? " · " + detail : "")); }
}

Edu.session = { usn: "1NH23CS294", name: "Vignesh V", dob: "2005-04-18", role: "student", verified: true };
Edu.save();

const raw = saved["edupulse-state-v1"];
const state = JSON.parse(raw);
assert("a session is persisted", state.session && state.session.usn === "1NH23CS294");
assert("DOB is null in the persisted session", state.session.dob === null, String(state.session.dob));
assert("DOB never appears anywhere in persisted state", !raw.includes("2005-04-18"));
assert("identity is still remembered", state.session.verified === true && state.session.role === "student");

console.log("\n" + (failures.length ? failures.length + " FAILED" : "ALL TESTS PASSED") + " (" + passed + " passed)");
if (failures.length) process.exit(1);
