/* Synthetic demo accounts.
 *
 * They are deliberately separate from the seeded academic records: the USN is
 * only an identifier, and each account carries a role (student / faculty /
 * staff). Passwords are hashed at boot with scrypt and never stored in plain
 * text. Replace this module with the institution's identity provider for real
 * users. */

"use strict";

const { hashPassword } = require("./auth");

const DEMO_PASSWORD = "Demo@1234";

const DEMO_ACCOUNTS = [
  { usn: "1NH23CS294", name: "Vignesh V", role: "student", program: "CSE", demo: true },
  { usn: "FAC001", name: "Dr. Priya Nair", role: "faculty", subjects: ["Mathematics"], demo: true },
  { usn: "FAC002", name: "Prof. Anil Kumar", role: "faculty", subjects: ["Computer Science"], demo: true },
  { usn: "STAFF01", name: "Exam Office", role: "staff", demo: true }
];

const accounts = DEMO_ACCOUNTS.map(function (account) {
  const hashed = hashPassword(DEMO_PASSWORD);
  return Object.assign({}, account, { salt: hashed.salt, passwordHash: hashed.hash });
});

function findAccount(usn) {
  const id = String(usn || "").trim().toUpperCase();
  return accounts.find(function (a) { return a.usn === id; }) || null;
}

/* USN -> academic record id. Real deployments would store this mapping. */
const DATA_USER_IDS = { "1NH23CS294": "u1" };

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
    program: account.program || null,
    subjects: account.subjects || []
  };
}

module.exports = { DEMO_PASSWORD, DEMO_ACCOUNTS: accounts, findAccount, publicAccount, dataUserId };
