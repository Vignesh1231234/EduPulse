/* Pure calculation layer — the same rules as the frontend's js/data.js.
 * Keeping this free of Azure SDK code makes it unit-testable. */

"use strict";

function pad(n) {
  return String(n).padStart(2, "0");
}

function dateKey(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function todayKey(now = new Date()) {
  return dateKey(now);
}

function monthKeyOf(date) {
  return date.getFullYear() + "-" + pad(date.getMonth() + 1);
}

function currentMonthKey(now = new Date()) {
  return monthKeyOf(now);
}

function addDays(d, n) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function fmtShort(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function subjectStats(attendance, subject, now = new Date()) {
  const map = attendance[subject] || {};
  const today = todayKey(now);
  let present = 0;
  let late = 0;
  let absent = 0;
  let total = 0;

  for (const key of Object.keys(map)) {
    if (key > today) continue;
    const status = map[key];
    if (status !== "P" && status !== "L" && status !== "A") continue;
    total++;
    if (status === "P") present++;
    else if (status === "L") late++;
    else absent++;
  }

  const denominator = present + absent;
  const rate = denominator > 0 ? Math.round((100 * present) / denominator) : 0;
  return { present, late, absent, total, rate };
}

function overallAttendance(attendance, subjects, now = new Date()) {
  let present = 0;
  let late = 0;
  let absent = 0;
  let total = 0;

  for (const subject of subjects) {
    const stats = subjectStats(attendance, subject, now);
    present += stats.present;
    late += stats.late;
    absent += stats.absent;
    total += stats.total;
  }

  const denominator = present + absent;
  const rate = denominator > 0 ? Math.round((100 * present) / denominator) : 0;
  return { present, late, absent, total, rate };
}

function attTrend(attendance, subjects, days = 30, now = new Date()) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = addDays(now, -i);
    const key = dateKey(day);
    let present = 0;
    let absent = 0;

    for (const subject of subjects) {
      const status = (attendance[subject] || {})[key];
      if (status === "P") present++;
      else if (status === "A") absent++;
    }

    const denominator = present + absent;
    out.push({
      key,
      label: fmtShort(day),
      value: denominator > 0 ? Math.round((100 * present) / denominator) : 0
    });
  }
  return out;
}

function gradeOf(pct) {
  const value = pct || 0;
  if (value >= 97) return { letter: "A+", points: 4.0, label: "Outstanding" };
  if (value >= 90) return { letter: "A", points: 4.0, label: "Excellent" };
  if (value >= 83) return { letter: "A-", points: 3.7, label: "Very Good" };
  if (value >= 80) return { letter: "B+", points: 3.3, label: "Good" };
  if (value >= 70) return { letter: "B", points: 3.0, label: "Above Average" };
  if (value >= 60) return { letter: "B-", points: 2.7, label: "Average" };
  if (value >= 50) return { letter: "C+", points: 2.3, label: "Below Average" };
  if (value >= 40) return { letter: "C", points: 2.0, label: "Pass" };
  return { letter: "F", points: 0.0, label: "Fail" };
}

function subjectPercent(marks, subject) {
  const mark = marks[subject];
  if (!mark || !mark.max) return 0;
  return Math.round((100 * mark.score) / mark.max);
}

function overallMarks(marks, subjects) {
  let sum = 0;
  let count = 0;
  let best = null;
  let worst = null;

  for (const subject of subjects) {
    const pct = subjectPercent(marks, subject);
    sum += pct;
    count++;
    if (!best || pct > best.p) best = { sub: subject, p: pct };
    if (!worst || pct < worst.p) worst = { sub: subject, p: pct };
  }

  const avg = count > 0 ? Math.round(sum / count) : 0;
  return { avg, grade: gradeOf(avg), best, worst };
}

function effectiveStatus(assignment, now = new Date()) {
  if (assignment.status === "pending" && assignment.due < todayKey(now)) {
    return "overdue";
  }
  return assignment.status;
}

function buildSummary(data, now = new Date()) {
  const attendance = overallAttendance(data.attendance, data.subjects, now);
  const marks = overallMarks(data.marks, data.subjects);
  const pending = data.assignments.filter(function (a) {
    return a.status === "pending";
  });
  const overdue = pending.filter(function (a) {
    return a.due < todayKey(now);
  });
  const active = data.projects.filter(function (p) {
    return p.status === "active";
  });
  const avgProgress = active.length
    ? Math.round(active.reduce(function (sum, p) { return sum + p.progress; }, 0) / active.length)
    : 0;

  return {
    user: data.user,
    attendance,
    marks,
    assignments: { pending: pending.length, overdue: overdue.length },
    projects: { active: active.length, avgProgress },
    trend: attTrend(data.attendance, data.subjects, 30, now)
  };
}

function buildAttendanceView(data, { subject, month }, now = new Date()) {
  const parts = month.split("-").map(Number);
  const year = parts[0];
  const monthIndex = parts[1] - 1;
  const days = {};
  const map = data.attendance[subject] || {};
  const totalDays = daysInMonth(year, monthIndex);

  for (let day = 1; day <= totalDays; day++) {
    const key = year + "-" + pad(parts[1]) + "-" + pad(day);
    if (map[key]) days[key] = map[key];
  }

  return {
    subject,
    month,
    days,
    stats: subjectStats(data.attendance, subject, now),
    overall: overallAttendance(data.attendance, data.subjects, now),
    subjects: data.subjects
  };
}

function buildMarksView(data) {
  return {
    subjects: data.subjects,
    marks: data.marks,
    overall: overallMarks(data.marks, data.subjects)
  };
}

function buildAssignmentsView(data, now = new Date()) {
  const assignments = data.assignments.map(function (assignment) {
    return Object.assign({}, assignment, {
      effectiveStatus: effectiveStatus(assignment, now)
    });
  });
  const pending = assignments.filter(function (a) {
    return a.status === "pending";
  });
  const overdue = assignments.filter(function (a) {
    return a.effectiveStatus === "overdue";
  });

  return { assignments, pending: pending.length, overdue: overdue.length };
}

function buildProjectsView(data) {
  return { projects: data.projects };
}

module.exports = {
  currentMonthKey,
  dateKey,
  todayKey,
  daysInMonth,
  subjectStats,
  overallAttendance,
  attTrend,
  gradeOf,
  subjectPercent,
  overallMarks,
  effectiveStatus,
  buildSummary,
  buildAttendanceView,
  buildMarksView,
  buildAssignmentsView,
  buildProjectsView
};
