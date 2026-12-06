/* Synthetic demo + sandbox accounts.
 *
 * They are deliberately separate from the seeded academic records: the USN is
 * only an identifier, and each account carries a role (student / faculty /
 * staff). Passwords are hashed at boot with scrypt and never stored in plain
 * text. Replace this module with the institution's identity provider for real
 * users.
 *
 * Sandbox accounts are disposable: POST /api/sandbox/reset clears everything
 * they created. See sandbox.js. */

"use strict";

const { hashPassword } = require("./auth");

const DEMO_PASSWORD = "Demo@1234";
const SANDBOX_PASSWORD = "Sandbox@1234";

const ACCOUNT_DEFS = [
  { usn: "1NH23CS294", name: "Vignesh V", role: "student", program: "CSE", demo: true },
  { usn: "FAC001", name: "Dr. Priya Nair", role: "faculty", subjects: ["Mathematics"], demo: true },
  { usn: "FAC002", name: "Prof. Anil Kumar", role: "faculty", subjects: ["Computer Science"], demo: true },
  { usn: "STAFF01", name: "Exam Office", role: "staff", demo: true },
  { usn: "SBX-STU01", name: "Sandbox Student", role: "student", program: "CSE", sandbox: true, password: SANDBOX_PASSWORD },
  { usn: "SBX-FAC01", name: "Sandbox Teacher", role: "faculty", subjects: ["Mathematics"], sandbox: true, password: SANDBOX_PASSWORD }
];

const accounts = ACCOUNT_DEFS.map(function (account) {
  const hashed = hashPassword(account.password || DEMO_PASSWORD);
  const copy = Object.assign({}, account);
  delete copy.password;
  return Object.assign(copy, { salt: hashed.salt, passwordHash: hashed.hash });
});

function findAccount(usn) {
  const id = String(usn || "").trim().toUpperCase();
  return accounts.find(function (a) { return a.usn === id; }) || null;
}

/* USN -> academic record id. Real deployments would store this mapping.
 * The sandbox student shares the single seeded academic record (u1) in this
 * demo; submissions/corrections/audit are still partitioned per account. */
const DATA_USER_IDS = { "1NH23CS294": "u1", "SBX-STU01": "u1" };

function dataUserId(account) {
  const usn = account && account.usn ? account.usn : account;
  return DATA_USER_IDS[usn] || String(usn || "");
}

function publicAccount(account) {
  if (!account) return null;
  return {
    usn: account.usn,
    name: account.name,
    role: account.role,
    demo: Boolean(account.demo),
    sandbox: Boolean(account.sandbox),
    program: account.program || null,
    subjects: account.subjects || []
  };
}

function sandboxAccounts() {
  return accounts.filter(function (a) { return a.sandbox; });
}

module.exports = { DEMO_PASSWORD, SANDBOX_PASSWORD, DEMO_ACCOUNTS: accounts, findAccount, publicAccount, dataUserId, sandboxAccounts };
