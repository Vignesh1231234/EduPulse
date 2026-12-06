/* Central academic calculations.
 *
 * Attendance rate, subject stats, the 10-point grade scale, SGPA/CGPA and
 * exam eligibility live here so every endpoint uses the same formulas. */

"use strict";

const RULES = {
  minAttendance: 75,
  minInternal: 40,
  minCgpa: 6.0,
  scholarshipCgpa: 8.0,
  placementCgpa: 6.5,
  honorsCgpa: 9.0
};

/* Attendance policy (one definition, used by every endpoint):
 *   Present and Late count as attended.
 *   Approved medical leave counts as attended (excused).
 *   Cancelled classes are excluded completely.
 *   Rate = attended / (attended + absent), rounded. */
const ATTENDANCE_POLICY = {
  lateCountsAsAttended: true,
  excusedLeaveCountsAsAttended: true,
  cancelledClassesExcluded: true,
  label: "Late classes count as attended · approved medical leave counts as attended · cancelled classes are excluded",
  formula: "rate = (Present + Late + Medical) ÷ (Present + Late + Medical + Absent)"
};

function attendedOf(counts) {
  return (counts.present || 0) + (counts.late || 0) + (counts.medical || 0);
}

function attendanceRate(counts) {
  const attended = attendedOf(counts);
  const held = attended + (counts.absent || 0);
  return held > 0 ? Math.round((100 * attended) / held) : 0;
}

function subjectStats(days) {
  const counts = { present: 0, late: 0, absent: 0, medical: 0, cancelled: 0, total: 0 };
  Object.keys(days || {}).forEach(function (key) {
    const status = days[key];
    if (status === "C") { counts.cancelled++; return; }
    if (["P", "L", "A", "ML"].indexOf(status) === -1) return;
    counts.total++;
    if (status === "P") counts.present++;
    else if (status === "L") counts.late++;
    else if (status === "ML") counts.medical++;
    else counts.absent++;
  });
  counts.attended = attendedOf(counts);
  counts.held = counts.attended + counts.absent;
  counts.rate = attendanceRate(counts);
  return counts;
}

function overallAttendance(attendanceBySubject) {
  const total = { present: 0, late: 0, absent: 0, medical: 0, cancelled: 0, total: 0 };
  Object.keys(attendanceBySubject || {}).forEach(function (subject) {
    const stats = subjectStats(attendanceBySubject[subject]);
    total.present += stats.present;
    total.late += stats.late;
    total.absent += stats.absent;
    total.medical += stats.medical;
    total.cancelled += stats.cancelled;
    total.total += stats.total;
  });
  total.attended = attendedOf(total);
  total.held = total.attended + total.absent;
  total.rate = attendanceRate(total);
  return total;
}

/* 10-point scale used by the college grading rules. */
function gradePoints(percent) {
  const p = Number(percent) || 0;
  if (p >= 90) return 10;
  if (p >= 80) return 9;
  if (p >= 70) return 8;
  if (p >= 60) return 7;
  if (p >= 50) return 6;
  if (p >= 40) return 5;
  return 0;
}

function sgpa(subjectPercents) {
  const list = Object.keys(subjectPercents || {}).map(function (k) { return gradePoints(subjectPercents[k]); });
  if (!list.length) return 0;
  return Math.round((list.reduce(function (sum, gp) { return sum + gp; }, 0) / list.length) * 100) / 100;
}

function cgpa(semesters) {
  const done = (semesters || []).filter(function (s) { return s.sgpa != null; });
  const credits = done.reduce(function (n, s) { return n + (s.credits || 0); }, 0);
  const points = done.reduce(function (n, s) { return n + (s.sgpa || 0) * (s.credits || 0); }, 0);
  return credits ? Math.round((points / credits) * 100) / 100 : 0;
}

/* The ONE official academic summary every endpoint returns.
 * CGPA/SGPA are on the college's 10-point scale, weighted by credits. */
function officialAcademics(semesters, programmeCredits) {
  const list = semesters || [];
  const done = list.filter(function (s) { return s.sgpa != null; });
  const creditsEarned = done.reduce(function (n, s) { return n + (s.credits || 0); }, 0);
  const latest = done.length ? done[done.length - 1].sgpa : 0;
  return {
    cgpa: cgpa(list),
    sgpa: latest,
    creditsEarned: creditsEarned,
    creditsTotal: Number(programmeCredits) || 120,
    scale: "10-point"
  };
}

function eligibility(input) {
  const rules = Object.assign({}, RULES, input.rules || {});
  const cgpaValue = Number(input.cgpa) || 0;
  const attendance = Number(input.attendanceRate) || 0;
  const internalAvg = Number(input.internalAvg) || 0;
  const feeDue = Number(input.feeDue) || 0;
  const activeBacklogs = Number(input.activeBacklogs) || 0;

  const checks = [
    { key: "attendance", scope: "exam", label: "Attendance ≥ " + rules.minAttendance + "%", pass: attendance >= rules.minAttendance, detail: attendance + "%" },
    { key: "fees", scope: "exam", label: "Exam fees paid", pass: feeDue === 0, detail: feeDue ? "₹" + feeDue : "cleared" },
    { key: "internals", scope: "exam", label: "Internals ≥ " + rules.minInternal + "%", pass: internalAvg >= rules.minInternal, detail: internalAvg + "%" },
    { key: "cgpa", scope: "exam", label: "CGPA ≥ " + rules.minCgpa.toFixed(1), pass: cgpaValue >= rules.minCgpa, detail: cgpaValue.toFixed(2) },
    { key: "placement-cgpa", scope: "placement", label: "CGPA ≥ " + rules.placementCgpa.toFixed(1), pass: cgpaValue >= rules.placementCgpa, detail: cgpaValue.toFixed(2) },
    { key: "placement-backlogs", scope: "placement", label: "No active backlogs", pass: activeBacklogs === 0, detail: activeBacklogs + " active" },
    { key: "scholarship-cgpa", scope: "scholarship", label: "CGPA ≥ " + rules.scholarshipCgpa.toFixed(1), pass: cgpaValue >= rules.scholarshipCgpa, detail: cgpaValue.toFixed(2) },
    { key: "honors-cgpa", scope: "honors", label: "CGPA ≥ " + rules.honorsCgpa.toFixed(1), pass: cgpaValue >= rules.honorsCgpa, detail: cgpaValue.toFixed(2) }
  ];

  const exam = checks.filter(function (c) { return c.scope === "exam"; });
  return {
    eligible: exam.every(function (c) { return c.pass; }),
    checks: checks,
    rules: rules
  };
}

module.exports = { RULES, ATTENDANCE_POLICY, attendanceRate, attendedOf, subjectStats, overallAttendance, gradePoints, sgpa, cgpa, officialAcademics, eligibility };
