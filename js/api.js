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
      var headers = { accept: "application/json" };
      if (token) headers["authorization"] = "Bearer " + token;
      var response = await fetch(base + path, {
        headers: headers,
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

  var TOKEN_KEY = "edupulse.apiToken";
  var token = null; // protected-API bearer token (set after a verified login)
  try { token = window.sessionStorage ? sessionStorage.getItem(TOKEN_KEY) : null; } catch (err) { token = null; }

  function rememberToken(value) {
    token = value || null;
    try {
      if (window.sessionStorage) {
        if (token) sessionStorage.setItem(TOKEN_KEY, token);
        else sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch (err) { /* storage may be blocked; the in-memory token still works */ }
  }

  function authHeaders(extra) {
    var headers = Object.assign({ "content-type": "application/json", accept: "application/json" }, extra || {});
    if (token) headers["authorization"] = "Bearer " + token;
    return headers;
  }

  async function post(path, body, extraHeaders) {
    if (!base) throw new Error("EDUPULSE_API_BASE is not set");

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);

    try {
      var response = await fetch(base + path, {
        method: "POST",
        headers: authHeaders(extraHeaders),
        body: JSON.stringify(body),
        signal: controller.signal
      });
      if (!response.ok) {
        var detail = null;
        try { var ej = await response.json(); detail = ej && ej.error; } catch (err) { /* non-JSON error */ }
        var error = new Error("API responded " + response.status + (detail && detail.message ? ": " + detail.message : ""));
        error.status = response.status;
        error.code = detail && detail.code;
        throw error;
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  /* Sign in against the protected backend. Returns true on success.
   * The static site keeps its local demo fallback when this fails. */
  async function login(usn, password) {
    if (!base) return false;
    try {
      var response = await fetch(base + "/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ usn: usn, password: password })
      });
      if (!response.ok) return false;
      var data = await response.json();
      if (data && data.token) { rememberToken(data.token); return true; }
      return false;
    } catch (err) {
      if (window.console) console.warn("[EduAPI] backend login failed.");
      return false;
    }
  }

  /* Server-verified USN + date of birth (demo identity bridge).
   * Returns { ok, user, token } and the role always comes from the server. */
  async function demoLogin(usn, dob) {
    if (!base) return { ok: false, reason: "not_configured" };
    try {
      var response = await fetch(base + "/auth/demo-login", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ usn: usn, dob: dob })
      });
      var data = null;
      try { data = await response.json(); } catch (e2) { data = null; }
      if (!response.ok) return { ok: false, status: response.status, error: data && data.error ? data.error.message : "Sign-in failed." };
      if (!data || !data.token) return { ok: false, error: "Sign-in failed." };
      rememberToken(data.token);
      return { ok: true, user: data.user, token: data.token };
    } catch (err) {
      return { ok: false, reason: "unreachable", error: "The college API is unreachable." };
    }
  }

  function logout() { rememberToken(null); }
  function isAuthed() { return Boolean(token); }

  /* Authorized file open: fetch protected bytes with our token, then blob-URL. */
  async function openFile(pathOrUrl) {
    if (!base || !token) return { ok: false, reason: "not_authed" };
    var full = /^https?:\/\//.test(pathOrUrl)
      ? pathOrUrl
      : base + (pathOrUrl.charAt(0) === "/" ? pathOrUrl.replace(/^\/api/, "") : "/" + pathOrUrl);
    try {
      var response = await fetch(full, { headers: { authorization: "Bearer " + token } });
      if (!response.ok) return { ok: false, status: response.status };
      var blob = await response.blob();
      var objUrl = URL.createObjectURL(blob);
      window.open(objUrl, "_blank");
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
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

  async function submitAssignment(submission, idempotencyKey) {
    try {
      var headers = idempotencyKey ? { "idempotency-key": idempotencyKey } : {};
      return await post("/submissions", submission, headers);
    } catch (err) {
      warn(err);
      return { submission: null, offline: true, error: err.message };
    }
  }

  /* Clears the disposable sandbox data on the server (best effort). */
  async function resetSandbox() {
    if (!base || !token) return { ok: false, reason: "not_authed" };
    try {
      var response = await fetch(base + "/sandbox/reset", { method: "POST", headers: { authorization: "Bearer " + token } });
      if (!response.ok) return { ok: false, status: response.status };
      return { ok: true, body: await response.json() };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  /* Assignment submissions visible to the signed-in account. */
  async function getSubmissions() {
    try {
      return await get("/submissions");
    } catch (err) {
      warn(err);
      return { submissions: [], offline: true, error: err.message };
    }
  }

  /* Teacher: grade or request revision on a real submission. */
  async function gradeSubmission(submissionId, payload, idempotencyKey) {
    try {
      var headers = idempotencyKey ? { "idempotency-key": idempotencyKey } : {};
      return await post("/submissions/" + encodeURIComponent(submissionId) + "/grade", payload, headers);
    } catch (err) {
      warn(err);
      return { submission: null, offline: true, error: err.message };
    }
  }

  return {
    base: base,
    isConfigured: Boolean(base),
    login: login,
    demoLogin: demoLogin,
    logout: logout,
    isAuthed: isAuthed,
    submitGrievance: submitGrievance,
    submitAssignment: submitAssignment,
    getSubmissions: getSubmissions,
    getAppointments: function () { return get("/appointments"); },
    bookAppointment: function (booking, key) { return post("/appointments", booking, { "idempotency-key": key }); },
    cancelAppointment: function (id) { return post("/appointments/" + encodeURIComponent(id) + "/cancel", {}); },
    getDemoFees: function () { return get("/demo-fees"); },
    payDemoFee: function (id, method) { return post("/demo-fees/" + encodeURIComponent(id) + "/pay", { method: method }); },
    resetSandbox: resetSandbox,
    gradeSubmission: gradeSubmission,
    openFile: openFile,
    getHealth: getHealth,
    getMe: getMe,
    getSummary: getSummary,
    getAttendance: getAttendance,
    getMarks: getMarks,
    getAssignments: getAssignments,
    getProjects: getProjects
  };
})();
