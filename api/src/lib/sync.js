/* Server-side academic sync.
 *
 * Pure functions over a state object so sync (and especially conflict
 * handling) is testable without any frontend. Mirrors the frontend's rules:
 *   - sentences containing a YYYY-MM-DD date
 *   - "due | deadline | submit"  -> update an assignment's due date
 *   - "exam" + a known subject   -> add a scheduled exam
 *
 * Conflict rule: if two pending inbox items propose different dates for the
 * same assignment, NOTHING is auto-applied for that assignment; both items
 * are flagged as a conflict for human review. Unchanged dates are no-ops.
 *
 * Every applied change records old value, new value and source for audit. */

"use strict";

const DATE_RE = /\d{4}-\d{2}-\d{2}/g;

function matchAssignment(text, assignments) {
  const t = String(text || "").toLowerCase();
  let best = null;
  let bestScore = 0;
  (assignments || []).forEach(function (a) {
    if (a.status === "graded") return;
    const words = String(a.title || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ").filter(function (w) { return w.length > 3; });
    let score = 0;
    words.forEach(function (w) { if (t.includes(w)) score++; });
    if (a.subject && t.includes(String(a.subject).toLowerCase())) score += 2;
    if (score > bestScore) { bestScore = score; best = a; }
  });
  return bestScore >= 2 ? best : null;
}

/* Collect proposals from pending items before applying anything (two-phase). */
function collectProposals(items, assignments, subjects) {
  const proposals = []; // { itemId, source, kind, assignmentId?, subject?, date }
  (items || []).forEach(function (item) {
    if (item.processed) return;
    String(item.text || "").split(/[.!?]\s+/).forEach(function (sent) {
      const dates = sent.match(DATE_RE) || [];
      if (!dates.length) return;
      const date = dates[0];
      const subject = (subjects || []).find(function (s) { return sent.toLowerCase().includes(String(s).toLowerCase()); });
      if (/due|deadline|submit/i.test(sent)) {
        const a = matchAssignment(item.text, assignments);
        if (a) proposals.push({ itemId: item.id, source: item.source, kind: "deadline", assignmentId: a.id, title: a.title, date: date });
      } else if (/exam/i.test(sent) && subject) {
        proposals.push({ itemId: item.id, source: item.source, kind: "exam", subject: subject, date: date });
      }
    });
  });
  return proposals;
}

function runSync(state) {
  const assignments = (state.assignments || []).map(function (a) { return Object.assign({}, a); });
  const exams = (state.exams || []).map(function (e) { return Object.assign({}, e); });
  const subjects = state.subjects || [];
  const items = (state.syncInbox || []).map(function (x) { return Object.assign({}, x); });
  const pending = items.filter(function (x) { return !x.processed; });

  const log = [];
  const conflicts = [];
  let applied = 0;

  const proposals = collectProposals(pending, assignments, subjects);

  // group deadline proposals per assignment to detect conflicts
  const byAssignment = {};
  proposals.forEach(function (p) {
    if (p.kind !== "deadline") return;
    (byAssignment[p.assignmentId] = byAssignment[p.assignmentId] || []).push(p);
  });

  const conflictedItems = new Set();

  // conflicting proposals: same assignment, differing dates -> flag, don't apply
  Object.keys(byAssignment).forEach(function (assignmentId) {
    const group = byAssignment[assignmentId];
    const distinctDates = Array.from(new Set(group.map(function (p) { return p.date; })));
    if (distinctDates.length > 1) {
      const conflict = {
        kind: "deadline_conflict", assignmentId: assignmentId, title: group[0].title,
        proposals: group.map(function (p) { return { date: p.date, source: p.source, itemId: p.itemId }; }),
        message: "Conflicting due dates proposed; not applied automatically."
      };
      conflicts.push(conflict);
      group.forEach(function (p) { conflictedItems.add(p.itemId); });
    }
  });

  proposals.forEach(function (p) {
    if (p.kind === "deadline") {
      if (conflictedItems.has(p.itemId)) return; // skip conflicted
      const a = assignments.find(function (x) { return x.id === p.assignmentId; });
      if (!a) return;
      if (a.due !== p.date) {
        const before = a.due;
        a.due = p.date;
        applied++;
        log.push({ source: p.source, ok: true, text: "Deadline updated · " + a.title + " -> " + p.date, kind: "deadline", assignmentId: a.id, before: before, after: p.date });
      } else {
        log.push({ source: p.source, ok: true, text: "Deadline already up to date · " + a.title, kind: "noop" });
      }
    } else if (p.kind === "exam") {
      const exists = exams.some(function (e) { return e.subject === p.subject && e.date === p.date; });
      if (!exists) {
        exams.unshift({ id: "ex" + Date.now() + Math.random().toString(16).slice(2, 6), name: "Midterm Exam (auto-synced)", subject: p.subject, date: p.date, score: "–", grade: "–", result: "Scheduled" });
        applied++;
        log.push({ source: p.source, ok: true, text: "Exam added · " + p.subject + " · " + p.date, kind: "exam", before: null, after: p.date });
      } else {
        log.push({ source: p.source, ok: true, text: "Exam already scheduled · " + p.subject + " · " + p.date, kind: "noop" });
      }
    }
  });

  // conflicts are logged + require review; conflicted items are NOT marked processed
  pending.forEach(function (item) {
    const hasConflict = conflictedItems.has(item.id);
    if (!hasConflict) item.processed = true;
  });

  return {
    assignments: assignments,
    exams: exams,
    syncInbox: items,
    applied: applied,
    conflicts: conflicts,
    log: log,
    proposals: proposals
  };
}

module.exports = { runSync, matchAssignment, collectProposals };
