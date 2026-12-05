/* EduPulse · API client (Phase 1)
 *
 * Wire-up (after the Function App is deployed):
 *
 *   <script>window.EDUPULSE_API_BASE = "https://<app>.azurewebsites.net/api";</script>
 *   <script src="js/data.js"></script>
 *   <script src="js/api.js"></script>
 *   <script src="js/charts.js"></script>
 *   <script src="js/app.js"></script>
 *
 * Every method falls back to the local Edu.* data when the API is not
 * configured, unreachable or returns an error. The static site therefore
 * keeps working exactly as before until a view opts in.
 */
window.EduAPI = (function () {
  "use strict";

  var base = String(window.EDUPULSE_API_BASE || "").replace(/\/+$/, "");
  var TIMEOUT_MS = 3000;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function defaultMonth() {
    var now = new Date();
    return now.getFullYear() + "-" + pad(now.getMonth() + 1);
  }

  async function get(path) {
    if (!base) throw new Error("EDUPULSE_API_BASE is not set");

    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, TIMEOUT_MS);

    try {
      var response = await fetch(base + path, {
        headers: { accept: "application/json" },
        signal: controller.signal
      });
      if (!response.ok) throw new Error("API responded " + response.status);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function warn(err) {
    if (window.console && console.warn) {
      console.warn("[EduAPI] " + err.message + " — using local data.");
    }
  }

  async function post(path, body) {
    if (!base) throw new Error("EDUPULSE_API_BASE is not set");

    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, TIMEOUT_MS);

    try {
      var response = await fetch(base + path, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal
      });
      if (!response.ok) throw new Error("API responded " + response.status);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---------------- local fallbacks ---------------- */

  function localSummary() {
    var att = Edu.overallAttendance();
    var mk = Edu.overallMarks();
    var pending = Edu.assignments.filter(function (a) {
      return a.status === "pending";
    });
    var overdue = pending.filter(function (a) {
      return a.due < Edu.todayKey();
    });
    var active = Edu.projects.filter(function (p) {
      return p.status === "active";
    });
    var avgProgress = active.length
      ? Math.round(
          active.reduce(function (sum, p) {
            return sum + p.progress;
          }, 0) / active.length
        )
      : 0;

    return {
      user: Edu.user,
      attendance: att,
      marks: mk,
      assignments: { pending: pending.length, overdue: overdue.length },
      projects: { active: active.length, avgProgress: avgProgress },
      trend: Edu.attTrend(30)
    };
  }

  function localAttendance(subject, month) {
    var map = (Edu.att && Edu.att[subject]) || {};
    var parts = String(month).split("-").map(Number);
    var year = parts[0];
    var monthNumber = parts[1];
    var totalDays = new Date(year, monthNumber, 0).getDate();
    var days = {};

    for (var day = 1; day <= totalDays; day++) {
      var key =
        year + "-" + pad(monthNumber) + "-" + pad(day);
      if (map[key]) days[key] = map[key];
    }

    return {
      subject: subject,
      month: month,
      days: days,
      stats: Edu.subjectStats(subject),
      overall: Edu.overallAttendance(),
      subjects: Edu.SUBJECTS
    };
  }

  function localMarks() {
    return {
      subjects: Edu.SUBJECTS,
      marks: Edu.marks,
      overall: Edu.overallMarks()
    };
  }

  function localAssignments() {
    var assignments = Edu.assignments.map(function (a) {
      return Object.assign({}, a, { effectiveStatus: Edu.effectiveStatus(a) });
    });
    var pending = assignments.filter(function (a) {
      return a.status === "pending";
    });
    var overdue = assignments.filter(function (a) {
      return a.effectiveStatus === "overdue";
    });
    return { assignments: assignments, pending: pending.length, overdue: overdue.length };
  }

  function localProjects() {
    return { projects: Edu.projects };
  }

  /* ---------------- public API ---------------- */

  async function getHealth() {
    try {
      return await get("/health");
    } catch (err) {
      return { status: "offline", error: err.message };
    }
  }

  async function getMe() {
    try {
      return await get("/me");
    } catch (err) {
      warn(err);
      return { user: Edu.user, subjects: Edu.SUBJECTS };
    }
  }

  async function getSummary() {
    try {
      return await get("/summary");
    } catch (err) {
      warn(err);
      return localSummary();
    }
  }

  async function getAttendance(subject, month) {
    var chosenSubject = subject || Edu.SUBJECTS[0];
    var chosenMonth = month || defaultMonth();
    try {
      return await get(
        "/attendance?subject=" +
          encodeURIComponent(chosenSubject) +
          "&month=" +
          encodeURIComponent(chosenMonth)
      );
    } catch (err) {
      warn(err);
      return localAttendance(chosenSubject, chosenMonth);
    }
  }

  async function getMarks() {
    try {
      return await get("/marks");
    } catch (err) {
      warn(err);
      return localMarks();
    }
  }

  async function getAssignments() {
    try {
      return await get("/assignments");
    } catch (err) {
      warn(err);
      return localAssignments();
    }
  }

  async function getProjects() {
    try {
      return await get("/projects");
    } catch (err) {
      warn(err);
      return localProjects();
    }
  }

  async function submitGrievance(grievance) {
    try {
      return await post("/grievances", grievance);
    } catch (err) {
      warn(err);
      return { grievance: null, offline: true };
    }
  }

  async function submitAssignment(submission) {
    try {
      return await post("/submissions", submission);
    } catch (err) {
      warn(err);
      return { submission: null, offline: true };
    }
  }

  return {
    base: base,
    isConfigured: Boolean(base),
    submitGrievance: submitGrievance,
    submitAssignment: submitAssignment,
    getHealth: getHealth,
    getMe: getMe,
    getSummary: getSummary,
    getAttendance: getAttendance,
    getMarks: getMarks,
    getAssignments: getAssignments,
    getProjects: getProjects
  };
})();
