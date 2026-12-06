/* ============ EduPulse · App Logic ============ */
(function(){
  const TITLES = {
    dashboard: { title: "Dashboard", sub: "Welcome back — here’s your academic pulse." },
    attendance: { title: "Attendance", sub: "Track and manage your class attendance." },
    marks: { title: "Marks", sub: "Exams, scores and academic performance." },
    assignments: { title: "Assignments", sub: "Homework, projects and deadlines." },
    projects: { title: "Projects", sub: "Collaborate and track your work." },
    fees: { title: "Fees", sub: "Review sample fees and try demo checkout." },
    help: { title: "Help Centre", sub: "Raise concerns and get support from your teachers." },
    medical: { title: "Medical Certificates", sub: "Upload medical certificates for teacher approval." },
    notes: { title: "Notes", sub: "Subject notes shared by your teachers." },
    activity: { title: "Activity Points", sub: "Upload activities and track your points out of 100." },
    exams: { title: "Exam History", sub: "Every exam result in one place." },
    proctorship: { title: "Proctorship Timetable", sub: "Your exam invigilation duties." },
    holidays: { title: "Holiday List", sub: "College holidays and festivals." },
    assistant: { title: "AI Assistant", sub: "Answers from official college documents and your academic record." },
    papers: { title: "Question Papers", sub: "Previous year papers with topic analysis." },
    eligibility: { title: "Eligibility", sub: "Attendance, exam, CGPA and SGPA criteria at a glance." },
    resources: { title: "Resource Marketplace", sub: "Share and download lab notes, manuals and study materials." },
    network: { title: "Developer Network", sub: "Find teammates for your next project." },
    market: { title: "Campus Market", sub: "Buy and sell books with your classmates." },
    grievance: { title: "Grievances", sub: "Anonymous complaints with automatic category and urgency analysis." },
    documents: { title: "Document Hub", sub: "Certificates, NOCs and official documents in one place." },
    appointments: { title: "Faculty Appointments", sub: "Parents can book meetings with faculty members." },
    lostfound: { title: "Lost & Found", sub: "Report lost items or return things you found on campus." },
    emergency: { title: "Emergency Assistance", sub: "Campus emergency contacts and instant SOS reporting." },
    sync: { title: "Sync Center", sub: "Deadlines, timetables and exam schedules extracted from college sources." },
    syllabus: { title: "Syllabus Progress", sub: "How much of each subject is covered." },
    internals: { title: "Internal Marks", sub: "IA-1, IA-2, IA-3, assignments and labs per subject." },
    seating: { title: "Seating Locator", sub: "Find your exam room, row and seat number." }
  };

  const NAV_ITEMS = [
    { path: "/", label: "Dashboard", group: "Academics", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
    { path: "/attendance", label: "Attendance", group: "Academics", icon: "M3 4h18v16H3zM16 2v4M8 2v4M3 10h18" },
    { path: "/marks", label: "Marks", group: "Academics", icon: "M12 2l8.5 4.5L12 11 3.5 6.5 12 2zM5 12v6c0 2.5 2.5 4 7 4s7-1.5 7-4v-6" },
    { path: "/assignments", label: "Assignments", group: "Academics", icon: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M8 2v4M16 2v4" },
    { path: "/projects", label: "Projects", group: "Academics", icon: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-1c1.08-1.62 0-5 0-5" },
    { path: "/notes", label: "Notes", group: "Academics", icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M8 7h8M8 11h6" },
    { path: "/activity", label: "Activity Points", group: "Academics", icon: "M12 2a7 7 0 0 1 7 7c0 3-2 5-3 7H8c-1-2-3-4-3-7a7 7 0 0 1 7-7zM8 19h8M9 22h6" },
    { path: "/syllabus", label: "Syllabus Progress", group: "Academics", icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M9 9l2 2 4-4" },
    { path: "/internals", label: "Internal Marks", group: "Academics", icon: "M9 2h6a1 1 0 0 1 1 1v1H8V3a1 1 0 0 1 1-1zM8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M10 12h4M10 16h4" },
    { path: "/sync", label: "Sync Center", group: "Exams & Schedule", icon: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" },
    { path: "/seating", label: "Seating Locator", group: "Exams & Schedule", icon: "M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" },
    { path: "/exams", label: "Exam History", group: "Exams & Schedule", icon: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" },
    { path: "/proctorship", label: "Proctorship Timetable", group: "Exams & Schedule", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16h6" },
    { path: "/holidays", label: "Holiday List", group: "Exams & Schedule", icon: "M12 3v18M3 12h18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" },
    { path: "/eligibility", label: "Eligibility", group: "Exams & Schedule", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" },
    { path: "/assistant", label: "AI Assistant", group: "AI Tools", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5" },
    { path: "/papers", label: "Question Papers", group: "AI Tools", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6" },
    { path: "/resources", label: "Resources", group: "Campus & Community", icon: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" },
    { path: "/network", label: "Developer Network", group: "Campus & Community", icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" },
    { path: "/market", label: "Campus Market", group: "Campus & Community", icon: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" },
    { path: "/grievance", label: "Grievances", group: "Campus & Community", icon: "M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10zM12 8v4M12 16h.01" },
    { path: "/documents", label: "Document Hub", group: "Campus & Community", icon: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" },
    { path: "/lostfound", label: "Lost & Found", group: "Campus & Community", icon: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35" },
    { path: "/emergency", label: "Emergency", group: "Campus & Community", icon: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24" },
    { path: "/appointments", label: "Faculty Appointments", group: "Student Services", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 14v3M10.5 15.5h3" },
    { path: "/fees", label: "Fees", group: "Student Services", icon: "M3 7h18M3 11h18M5 7l2 10h10l2-10M9 15h6" },
    { path: "/medical", label: "Medical Certificates", group: "Student Services", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15h6M12 12v6" },
    { path: "/help", label: "Help Centre", group: "Student Services", icon: "M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10zm0-6v-1a3 3 0 0 0 2-5 2 2 0 1 0-4 0M12 17h.01" }
  ];

  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }

  function teacherOf(subject){ return Edu.TEACHERS[subject] ? Edu.TEACHERS[subject].name : "Student Office"; }

  function notify(title, msg, view){
    Edu.notifications.unshift({ id:"no"+Date.now(), title:title, msg:msg, time:Edu.todayKey(), read:false, view:view || "" });
    Edu.save();
    updateBell();
    try{
      if(window.Notification && Notification.permission === "granted"){
        new Notification("EduPulse · " + title, { body: msg });
      }
    }catch(e){}
  }

  /* ---------------- live API ---------------- */
  function setApiBadge(online, mode){
    const el = document.getElementById("apiStatus");
    if(!el) return;
    Edu.apiOnline = Boolean(online);
    el.className = "api-badge " + (online ? "online" : "offline");
    el.textContent = online ? "● Live API" : "● Sample data";
    el.title = online
      ? "Connected to " + (window.EduAPI ? EduAPI.base : "the API") + (mode ? " · data: " + mode : "")
      : "API unreachable right now - the app is showing sample data";
  }

  function apiFirstLoad(){
    if(!window.EduAPI || !EduAPI.isConfigured){ setApiBadge(false); return; }
    EduAPI.getHealth().then(function(h){
      const online = h && h.status === "ok";
      setApiBadge(online, h && h.dataMode);
      const syncEl = document.getElementById("apiSyncTime");
      if(syncEl && online){
        syncEl.hidden = false;
        syncEl.textContent = "API contacted " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
        syncEl.title = "API contacted — read access to " + EduAPI.base;
      }
      if(!online || Edu.hadSavedState) return;
      return Promise.all([EduAPI.getMe(), EduAPI.getMarks(), EduAPI.getAssignments(), EduAPI.getProjects()]).then(function(r){
        const me = r[0], marks = r[1], assigns = r[2], projs = r[3];
        if(me && me.user){
          Edu.user.name = me.user.name || Edu.user.name;
          Edu.user.roll = me.user.roll || Edu.user.roll;
          Edu.user.cls = me.user.cls || Edu.user.cls;
          Edu.user.branch = me.user.branch || Edu.user.branch;
        }
        if(marks && marks.marks) Edu.marks = marks.marks;
        if(assigns && assigns.assignments){
          Edu.assignments = assigns.assignments.map(function(a){
            const local = Edu.assignments.find(function(x){ return x.id === a.id; }) || {};
            return Object.assign({}, local, { id:a.id, title:a.title, subject:a.subject, due:a.due, status:a.status, points:a.points, grade:a.grade });
          });
        }
        if(projs && projs.projects) Edu.projects = projs.projects;
        Edu.save();
        const h2 = (location.hash || "#/").replace(/^#/, "");
        setView(h2.replace(/^\//, "") || "dashboard");
        toast("Data loaded from the live EduPulse API");
      });
    }).catch(function(){ setApiBadge(false); });
  }

  function updateBell(){
    const dot = document.querySelector("#bellBtn .bell-dot");
    if(!dot) return;
    const unread = Edu.notifications.filter(function(n){ return !n.read; }).length;
    dot.style.display = unread ? "block" : "none";
  }

  /* ---------------- eligibility engine ---------------- */
  function examFeeDue(){
    if(Edu.session?.verified) return null;
    return Edu.fees.filter(function(f){ return f.category === "Exam" && f.status !== "paid"; }).reduce(function(s,f){ return s + f.amount; }, 0);
  }

  function eligibilityReport(){
    const rules = Edu.eligibilityRules;
    const att = Edu.overallAttendance();
    const mk = Edu.overallMarks();
    const feeDue = examFeeDue();
    const activeBacklogs = Edu.backlogs.filter(function(b){ return b.status === "active"; }).length;
    const cgpa = Edu.academics.cgpa;
    const ranAt = new Date().toISOString();
    const item = function(scope, name, pass, detail, fix, to, unverified){
      return { scope: scope, name: name, pass: pass, detail: detail, fix: fix, to: to || null, unverified: Boolean(unverified), ranAt: ranAt };
    };
    return {
      exam: [
        item("Exam", "Attendance ≥ " + rules.minAttendance + "%", att.rate >= rules.minAttendance, att.rate + "% overall", "Attend more classes or submit an approved medical certificate.", "/attendance", att.held === 0),
        item("Exam", "Exam fees paid", feeDue === 0, feeDue === null ? "Awaiting official fee status" : feeDue ? "₹" + feeDue.toLocaleString("en-IN") + " due" : "All cleared", feeDue === null ? "Confirm your fee status with the college office." : "Try the exam fee demo in the Fees section.", "/fees", feeDue === null),
        item("Exam", "Internal marks ≥ " + rules.minInternal + "%", mk.avg >= rules.minInternal, mk.avg + "% average", "Improve internals by resubmitting assignments."),
        item("Exam", "CGPA ≥ " + rules.minCgpa.toFixed(1) + " / 10", cgpa >= rules.minCgpa, cgpa.toFixed(2) + " / 10 CGPA", "Clear backlogs and improve grades.")
      ],
      placement: [
        item("Placement", "CGPA ≥ " + rules.placementCgpa.toFixed(1) + " / 10", cgpa >= rules.placementCgpa, cgpa.toFixed(2) + " / 10 CGPA", "Raise your CGPA above the placement cut-off."),
        item("Placement", "No active backlogs", activeBacklogs === 0, activeBacklogs + " active", "Clear active backlogs to unlock campus placements.")
      ],
      scholarship: [
        item("Scholarship", "CGPA ≥ " + rules.scholarshipCgpa.toFixed(1) + " / 10", cgpa >= rules.scholarshipCgpa, cgpa.toFixed(2) + " / 10 CGPA", "Merit scholarships need a CGPA of " + rules.scholarshipCgpa + " / 10 or higher."),
        item("Scholarship", "No active backlogs", activeBacklogs === 0, activeBacklogs + " active", "Clear active backlogs to apply for merit scholarships.")
      ],
      honors: [
        item("Honors", "CGPA ≥ " + rules.honorsCgpa.toFixed(1) + " / 10", cgpa >= rules.honorsCgpa, cgpa.toFixed(2) + " / 10 CGPA", "Honors degree requires a CGPA of " + rules.honorsCgpa + " / 10.")
      ]
    };
  }

  /* ---------------- document-grounded assistant ---------------- */
  const CHAT_STOP = new Set(["the","and","for","what","how","is","are","of","to","in","a","an","do","does","i","my","can","should","with","on","about","college","please","tell","me","when","where","which","will","from","by","be","it","this","that"]);

  function docAnswer(q){
    const tokens = q.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter(function(t){ return t.length > 2 && !CHAT_STOP.has(t); });
    if(!tokens.length) return null;
    let best = null, bestScore = 0;
    Edu.collegeDocs.forEach(function(doc){
      const title = (doc.title + " " + doc.category).toLowerCase();
      const body = doc.text.toLowerCase();
      let score = 0;
      tokens.forEach(function(t){
        if(title.includes(t)) score += 3;
        else if(body.includes(t)) score += 1;
      });
      if(score > bestScore){ bestScore = score; best = doc; }
    });
    if(!best || bestScore < 3) return null;
    const sentences = best.text.split(". ").filter(function(s){ return tokens.some(function(t){ return s.toLowerCase().includes(t); }); });
    const excerpt = sentences.length ? sentences.slice(0, 3).join(". ") : best.text;
    return { text: excerpt, source: best.title };
  }

  function personalAnswer(q){
    const att = Edu.overallAttendance();
    const mk = Edu.overallMarks();
    const rules = Edu.eligibilityRules;
    const active = Edu.backlogs.filter(function(b){ return b.status === "active"; }).length;
    const pending = Edu.backlogs.filter(function(b){ return b.status === "pending"; }).length;
    const cleared = Edu.backlogs.filter(function(b){ return b.status === "cleared"; }).length;
    const feeDue = Edu.fees.filter(function(f){ return f.status !== "paid"; }).reduce(function(s,f){ return s + f.amount; }, 0);
    const rep = eligibilityReport();

    if(/attendance|present|absent|bunk|75/.test(q)){
      const low = Edu.SUBJECTS.map(function(s){ return { s:s, r:Edu.subjectStats(s).rate }; }).sort(function(a,b){ return a.r - b.r; })[0];
      return "Your overall attendance is " + att.rate + "% (" + att.present + " present, " + att.late + " late, " + att.absent + " absent, " + (att.medical||0) + " medical of " + att.total + " classes). The minimum is " + rules.minAttendance + "%, so you are " + (att.rate >= rules.minAttendance ? "above the limit ✅" : "below the limit ❌") + ". Your lowest subject is " + low.s + " at " + low.r + "%.";
    }
    if(/sgpa/.test(q)) return "Your latest SGPA is " + Edu.academics.sgpa.toFixed(2) + " / 10 with " + Edu.academics.creditsEarned + " of " + Edu.academics.creditsTotal + " credits earned.";
    if(/cgpa|gpa|grade point/.test(q)) return "Your CGPA is " + Edu.academics.cgpa.toFixed(2) + " / 10 and your latest SGPA is " + Edu.academics.sgpa.toFixed(2) + " / 10. Scholarships need " + rules.scholarshipCgpa.toFixed(1) + " / 10, placements need " + rules.placementCgpa.toFixed(1) + " / 10, and honors needs " + rules.honorsCgpa.toFixed(1) + " / 10.";
    if(/backlog|arrear|fail/.test(q)) return "You have " + active + " active, " + pending + " pending (result awaited) and " + cleared + " cleared backlogs." + (active ? " Active: " + Edu.backlogs.filter(function(b){ return b.status === "active"; }).map(function(b){ return b.subject; }).join(", ") + "." : "");
    if(/eligible|eligibility|exam|hall ticket/.test(q)){
      const bad = rep.exam.filter(function(x){ return !x.pass; });
      return bad.length === 0
        ? "You are eligible for semester exams ✅. Attendance, fees, internals and CGPA all meet the criteria."
        : "You are not yet eligible for exams ❌. Missing: " + bad.map(function(x){ return x.name + " (" + x.detail + ")"; }).join("; ") + ". Fix: " + bad.map(function(x){ return x.fix; }).join(" ");
    }
    if(/marks|score|percentage|grade/.test(q)) return "Your average marks are " + mk.avg + "% (" + mk.grade.letter + " · " + mk.grade.label + "). Best subject: " + mk.best.sub + " (" + mk.best.p + "%), weakest: " + mk.worst.sub + " (" + mk.worst.p + "%).";
    if(/fee|due|payment|paid/.test(q)) return Edu.session?.verified ? "The Fees page shows sample fees. Confirm your actual balance with the college office." : feeDue ? "Your demo balance is ₹" + feeDue.toLocaleString("en-IN") + "." : "All sample fees are marked paid.";
    if(/assignment|deadline|homework|submission/.test(q)){
      const pend = Edu.assignments.filter(function(a){ return a.status === "pending"; });
      const over = pend.filter(function(a){ return a.due < Edu.todayKey(); });
      const next = Edu.assignments.filter(function(a){ return a.status === "pending"; }).sort(function(a,b){ return a.due.localeCompare(b.due); })[0];
      return "You have " + pend.length + " pending assignments" + (over.length ? " (" + over.length + " overdue)" : "") + (next ? ". Next due: " + next.title + " on " + Edu.fmtDate(Edu.dateFromKey(next.due)) : "") + ".";
    }
    if(/activity point/.test(q)){
      const pts = Edu.activityPoints.filter(function(a){ return a.status === "approved"; }).reduce(function(s,a){ return s + a.points; }, 0);
      return "You have " + pts + " approved activity points out of " + Edu.activityMax + " (" + Math.round(pts / Edu.activityMax * 100) + "%).";
    }
    return null;
  }

  /* ---------------- global search ---------------- */
  function searchAll(q){
    const query = String(q || "").toLowerCase().trim();
    if(!query) return [];
    const out = [];
    const push = function(type, label, to){
      if(String(label).toLowerCase().includes(query)) out.push({ type: type, label: label, to: to });
    };
    NAV_ITEMS.forEach(function(n){ push("Page", n.label, n.path); });
    Edu.SUBJECTS.forEach(function(s){ push("Subject", s + " · notes & attendance", "/notes"); });
    Edu.notes.forEach(function(n){ push("Note", n.title, "/notes"); });
    Edu.assignments.forEach(function(a){ push("Assignment", a.title, "/assignments"); });
    Edu.SUBJECTS.forEach(function(s){ push("Faculty", Edu.TEACHERS[s].name + " · " + s, "/appointments"); });
    Edu.books.forEach(function(b){ push("Book", b.title + " · ₹" + b.price, "/market"); });
    Edu.resources.forEach(function(r){ push("Resource", r.title, "/resources"); });
    Edu.documents.forEach(function(d){ push("Document", d.name, "/documents"); });
    Edu.collegeDocs.forEach(function(d){ push("College doc", d.title, "/assistant"); });
    return out.slice(0, 8);
  }

  /* "Can I miss Friday's lab?" - answer with the exact record, the rule, the
   * calculation and a link. Say explicitly what is missing when it is. */
  function missAnswer(q){
    if(!/\b(miss|skip|bunk|attend)\b/i.test(q)) return null;
    const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const dayName = DAYS.find(function(d){ return new RegExp("\\b" + d + "\\b", "i").test(q); });
    const kindMatch = /(\blab\b|\btutorial\b|\blecture\b)/i.exec(q);
    const kind = kindMatch ? kindMatch[1].toLowerCase() : null;
    const subject = Edu.SUBJECTS.find(function(s){ return q.toLowerCase().includes(s.toLowerCase()); });
    const today = new Date();
    const offset = dayName ? (DAYS.indexOf(dayName) - today.getDay() + 7) % 7 : 0;
    const target = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const dk = Edu.dateKey(target);

    if(!dayName){
      return { text: "Tell me which day (for example “Can I miss Friday’s lab?”) and I’ll check that day’s timetable and your attendance.", source: null };
    }
    const classes = (Edu.timetable || []).filter(function(c){ return c.day === target.getDay(); })
      .filter(function(c){ return !kind || c.kind.toLowerCase() === kind; })
      .filter(function(c){ return !subject || c.subject === subject; });
    if(!classes.length){
      const what = (kind || "class") + " on " + dayName + (subject ? " for " + subject : "");
      return { text: "I can’t answer that: I have no " + what + " in the timetable. The timetable may be out of date.", source: null, link: { label: "Check attendance", to: "/attendance" } };
    }
    const cls = classes[0];
    const stats = Edu.subjectStats(cls.subject);
    const plan = Edu.attendancePlan(cls.subject, Edu.eligibilityRules.minAttendance, 1);
    const rateIfMiss = Math.round(100 * stats.attended / (stats.held + 1));
    const rateIfAttend = Math.round(100 * (stats.attended + 1) / (stats.held + 1));
    const min = Edu.eligibilityRules.minAttendance;
    const verdict = rateIfMiss >= min
      ? "Yes - missing it still keeps you at " + rateIfMiss + "%."
      : (rateIfAttend >= min ? "Better not - attend to stay at or above " + min + "%." : "Attending won’t be enough on its own; your " + cls.subject + " attendance needs a broader fix.");
    return {
      text: verdict,
      source: "Your academic record · timetable",
      work: [
        { k: "Class", v: cls.subject + " " + cls.kind + " · " + dayName + " " + Edu.fmtMin(Edu.toMin(cls.start)) + "–" + Edu.fmtMin(Edu.toMin(cls.end)) + " · Room " + cls.room },
        { k: "Record", v: stats.rate + "% recorded · " + stats.attended + "/" + stats.held + " attended (" + stats.present + "P + " + stats.late + "L + " + stats.medical + "ML, " + stats.absent + "A)" },
        { k: "Rule", v: "Minimum " + min + "% · " + Edu.ATTENDANCE_POLICY.formula },
        { k: "If you miss", v: stats.attended + " ÷ (" + stats.held + " + 1) = " + rateIfMiss + "%" },
        { k: "If you attend", v: "(" + stats.attended + " + 1) ÷ (" + stats.held + " + 1) = " + rateIfAttend + "%" },
        { k: "Planner", v: plan.canMiss + " more class" + (plan.canMiss === 1 ? "" : "es") + " can be missed in the next 21 days" }
      ],
      link: { label: "Open " + cls.subject + " attendance", to: "/attendance" }
    };
  }

  function chatAnswer(q){
    const firstPerson = /\b(my|me|i|i'm|am|mine|myself)\b/i.test(q);
    const miss = missAnswer(q);
    if(miss) return miss;
    const p = personalAnswer(q.toLowerCase());
    const d = docAnswer(q);
    if(firstPerson && p) return { text: p, source: "Your academic record" };
    if(d) return d;
    if(p) return { text: p, source: "Your academic record" };
    return { text: "I couldn't find that in the official college documents. Try asking about attendance, exams, fees, scholarships, library, hostel, placements, CGPA rules or holidays - or ask about your own attendance, marks, CGPA or backlogs.", source: null };
  }

  /* ---------------- automatic academic sync ---------------- */
  function matchAssignment(text){
    const t = String(text).toLowerCase();
    let best = null, bestScore = 0;
    Edu.assignments.forEach(function(a){
      if(a.status === "graded") return;
      const words = a.title.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ").filter(function(w){ return w.length > 3; });
      let score = 0;
      words.forEach(function(w){ if(t.includes(w)) score++; });
      if(t.includes(a.subject.toLowerCase())) score += 2;
      if(score > bestScore){ bestScore = score; best = a; }
    });
    return bestScore >= 2 ? best : null;
  }

  function runSync(){
    const items = Edu.syncInbox.filter(function(x){ return !x.processed; });
    if(!items.length){ toast("Everything is already synced"); return; }
    let applied = 0;
    const log = function(source, text, ok){
      Edu.syncLog.unshift({ id:"sl"+Date.now()+Math.random().toString(16).slice(2,6), source:source, text:text, date:Edu.todayKey(), ok:ok !== false });
    };
    items.forEach(function(item){
      item.text.split(/[.!?]\s+/).forEach(function(sent){
        const dates = sent.match(/\d{4}-\d{2}-\d{2}/g) || [];
        if(!dates.length) return;
        const d = dates[0];
        const subject = Edu.SUBJECTS.find(function(s){ return sent.toLowerCase().includes(s.toLowerCase()); });
        if(/due|deadline|submit/i.test(sent)){
          const a = matchAssignment(item.text);
          if(a){
            if(a.due !== d){ a.due = d; applied++; log(item.source, "Deadline updated · " + a.title + " → " + Edu.fmtDate(Edu.dateFromKey(d))); }
            else log(item.source, "Deadline already up to date · " + a.title);
          }
        } else if(/exam/i.test(sent) && subject){
          const exists = Edu.exams.some(function(e){ return e.subject === subject && e.date === d; });
          if(!exists){
            Edu.exams.unshift({ id:"ex"+Date.now()+Math.random().toString(16).slice(2,6), name:"Midterm Exam (auto-synced)", subject:subject, date:d, score:"–", grade:"–", result:"Scheduled" });
            applied++;
            log(item.source, "Exam added · " + subject + " on " + Edu.fmtDate(Edu.dateFromKey(d)));
          } else log(item.source, "Exam already listed · " + subject + " on " + d);
        } else if(/proctor/i.test(sent)){
          const room = (sent.match(/Room\s+([A-Z]-\d+)/i) || [])[1];
          const time = (sent.match(/\d{1,2}:\d{2}\s?(AM|PM)/i) || [])[0] || "09:30 AM";
          const existing = Edu.proctorship.find(function(p){ return p.date === d; });
          if(existing){
            const changed = (room && existing.room !== "Room " + room) || existing.time !== time;
            if(room) existing.room = "Room " + room;
            existing.time = time;
            if(changed){ applied++; log(item.source, "Proctorship updated · " + existing.room + " · " + time + " on " + Edu.fmtDate(Edu.dateFromKey(d))); }
            else log(item.source, "Proctorship already up to date on " + d);
          } else {
            Edu.proctorship.unshift({ id:"pr"+Date.now()+Math.random().toString(16).slice(2,4), date:d, time:time, room:room ? "Room " + room : "Exam Hall", exam:"Duty (auto-synced)", duty:"Invigilator" });
            applied++;
            log(item.source, "Proctorship duty added · " + (room ? "Room " + room : "Exam Hall") + " on " + Edu.fmtDate(Edu.dateFromKey(d)));
          }
        } else if(/fee|hall ticket/i.test(sent)){
          log(item.source, "Reminder logged · " + sent.trim().slice(0, 90), false);
        }
      });
      item.processed = true;
    });
    Edu.lastSync = new Date().toISOString();
    Edu.save();
    notify("Academic sync complete", applied + " update(s) applied from " + items.length + " source item(s)", "sync");
    toast("Sync complete · " + applied + " updates applied");
    setView("sync");
  }

  function askChat(q){
    Edu.chat.push({ role: "user", text: q });
    const a = chatAnswer(q);
    Edu.chat.push({ role: "bot", text: a.text, source: a.source, work: a.work, link: a.link });
    setView("assistant");
    const log = document.getElementById("chatLog");
    if(log) log.scrollTop = log.scrollHeight;
  }

  /* ---------------- login ---------------- */
  function isLoggedIn(){ return !!(Edu.session && Edu.session.usn); }
  /* Teacher UI is only available with a role the SERVER verified.
   * Try Demo is a student sample session and never unlocks teacher actions. */
  function isTeacher(){ return !!(Edu.session && Edu.session.role === "teacher" && Edu.session.verified); }

  function parseDob(raw){
    const s = String(raw || "").trim();
    let y, m, d;
    let match = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
    if(match){ y = +match[1]; m = +match[2]; d = +match[3]; }
    else {
      match = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/);
      if(!match) return null;
      d = +match[1]; m = +match[2]; y = +match[3];
    }
    const dt = new Date(y, m - 1, d);
    if(dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function updateRoleBadge(){
    const el = document.getElementById("roleBadge");
    if(el) el.hidden = !isTeacher();
  }

  function showLogin(){
    let el = document.getElementById("loginScreen");
    if(!el){ el = document.createElement("div"); el.id = "loginScreen"; document.body.appendChild(el); }
    el.innerHTML = `
      <div class="login-wrap">
        <div class="login-card card">
          <div class="login-brand">
            <div class="brand-mark">EP</div>
            <div><div class="login-title">EduPulse</div><div class="login-sub">Student Portal</div></div>
          </div>
          <h2 class="login-heading">Welcome back</h2>
          <p class="login-lede">Sign in with your USN and date of birth. The college API verifies both and decides your role.</p>
          <form id="loginForm" class="form-grid" style="margin-top:18px">
            <div class="field"><label>USN</label><input name="usn" required placeholder="e.g. 1NH23CS294" autocomplete="username" maxlength="14"/></div>
            <div class="field"><label>Date of Birth</label><input name="dob" type="text" inputmode="numeric" placeholder="YYYY-MM-DD · e.g. 2005-04-18" autocomplete="bday" maxlength="10" required /></div>
            <div id="loginCountHint" class="login-hint"></div>
            <button class="btn btn-primary btn-block" type="submit" id="loginSubmit">Sign in</button>
            <button class="btn btn-demo btn-block" type="button" id="demoLogin">⚡ Try Demo · sample dashboard</button>
            <div id="loginError" class="login-error" role="alert" aria-live="polite"></div>
          </form>
          <div class="login-demo-note"><b>Try Demo</b> opens a synthetic sample dashboard without signing in. It is not your records.</div>
          <div class="login-help">Your role is set by the college, never chosen in this form. Sign-in is verified by the API.</div>
        </div>
      </div>`;
    const form = el.querySelector("#loginForm");
    const usnInput = form.querySelector('[name="usn"]');
    const hint = el.querySelector("#loginCountHint");
    function refreshHint(){
      const usn = usnInput.value.trim().toUpperCase();
      const rec = (Edu.logins || {})[usn];
      hint.textContent = rec ? "This USN has signed in " + rec.count + " time(s) on this device." : "";
    }
    usnInput.addEventListener("input", refreshHint);
    refreshHint();
    el.querySelector("#demoLogin").addEventListener("click", function(){
      const usn = "1NH23CS294";
      Edu.logins = Edu.logins || {};
      const count = ((Edu.logins[usn] && Edu.logins[usn].count) || 0) + 1;
      Edu.logins[usn] = { count: count, last: new Date().toISOString() };
      // Try Demo is a separate entry point: synthetic data, no server identity.
      Edu.session = { usn: usn, dob: "2005-04-18", role: "student", demo: true, verified: false, at: new Date().toISOString() };
      Edu.save();
      el.remove();
      toast("Demo session · synthetic sample data");
      route();
    });
    form.addEventListener("submit", async function(e){
      e.preventDefault();
      const usn = usnInput.value.trim().toUpperCase();
      const dobRaw = form.querySelector('[name="dob"]').value;
      const err = el.querySelector("#loginError");
      const submitBtn = el.querySelector("#loginSubmit");
      err.textContent = "";
      if(!/^[A-Z0-9-]{6,14}$/.test(usn)){ err.textContent = "Enter a valid USN (6–14 letters, digits or hyphens)."; return; }
      const dobDate = parseDob(dobRaw);
      if(!dobDate || dobDate >= new Date()){ err.textContent = "Enter your date of birth as YYYY-MM-DD (or DD-MM-YYYY)."; return; }
      const age = (Date.now() - dobDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      if(age < 10 || age > 100){ err.textContent = "Please check your date of birth."; return; }
      if(!(window.EduAPI && EduAPI.isConfigured)){
        err.textContent = "The college API is not reachable from this page. Use Try Demo to explore the sample dashboard.";
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = "Verifying…";
      const result = await EduAPI.demoLogin(usn, Edu.dateKey(dobDate));
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign in";
      if(!result.ok){
        err.textContent = result.status === 401 ? "USN or date of birth is incorrect." : (result.error || "Could not sign in. Try again.");
        return;
      }
      const serverRole = result.user && result.user.role;
      Edu.logins = Edu.logins || {};
      const count = ((Edu.logins[usn] && Edu.logins[usn].count) || 0) + 1;
      Edu.logins[usn] = { count: count, last: new Date().toISOString() };
      Edu.session = {
        usn: result.user.usn,
        name: result.user.name,
        dob: Edu.dateKey(dobDate),
        role: serverRole === "faculty" ? "teacher" : serverRole,
        serverRole: serverRole,
        verified: true,
        at: new Date().toISOString()
      };
      Edu.save();
      el.remove();
      toast("Signed in · " + serverRole + " · verified by the college API");
      hydrateFromServer();
      route();
    });
    usnInput.focus();
  }

  function logout(){
    Edu.session = null;
    Edu.serverSubmissions = [];
    Edu.save();
    if(window.EduAPI && EduAPI.logout) EduAPI.logout();
    closeModal();
    document.getElementById("view").innerHTML = "";
    location.hash = "#/";
    showLogin();
  }

  /* ---------------- notifications / profile modals ---------------- */
  let modalLastFocus = null;
  let modalKeyHandler = null;

  function modalFocusables(modal){
    return Array.prototype.slice.call(modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function(el){ return el.offsetParent !== null; });
  }

  function showModal(html){
    modalLastFocus = document.activeElement;
    const root = document.getElementById("modalRoot");
    root.innerHTML = `<div class="modal-overlay" data-act="close-modal"><div class="modal" role="dialog" aria-modal="true" tabindex="-1"><div class="modal-inner">${html}</div></div></div>`;
    const modal = root.querySelector(".modal");
    modal.addEventListener("click", function(ev){ ev.stopPropagation(); });
    const first = modalFocusables(modal)[0];
    (first || modal).focus();
    modalKeyHandler = function(e){
      if(e.key === "Escape"){ e.preventDefault(); closeModal(); return; }
      if(e.key !== "Tab") return;
      const list = modalFocusables(modal);
      if(!list.length) return;
      const firstEl = list[0];
      const lastEl = list[list.length - 1];
      if(e.shiftKey && (document.activeElement === firstEl || !modal.contains(document.activeElement))){
        e.preventDefault(); lastEl.focus();
      } else if(!e.shiftKey && document.activeElement === lastEl){
        e.preventDefault(); firstEl.focus();
      }
    };
    document.addEventListener("keydown", modalKeyHandler, true);
  }

  function openSos(){
    const top = Edu.emergencyContacts.slice(0, 4).map(function(c){
      const tel = String(c.number).replace(/[^0-9+]/g, "");
      return `<a class="ec-mini" href="tel:${esc(tel)}"><b>${esc(c.number)}</b><span>${esc(c.label)}</span></a>`;
    }).join("");
    showModal(`
      <div class="modal-title" style="color:#fb7185">Emergency</div>
      <div class="modal-sub">Call the right number right away.</div>
      <div class="ec-mini-grid">${top}</div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-act="close-modal">Close</button>
        <button class="btn btn-primary" data-act="sos-report" title="Simulated report - nothing is sent in this build">Report an incident (demo)</button>
      </div>`);
  }

  function openNotifications(){
    const prefs = Edu.notifPrefs || { muted: [], digest: "instant" };
    const all = Edu.notifications.slice().sort(function(a,b){ return (b.time||"").localeCompare(a.time||""); });
    const items = all.filter(function(n){ return prefs.muted.indexOf(n.category || "Other") === -1; });
    const hidden = all.length - items.length;
    const rows = items.map(function(n){
      const target = n.target || (n.view ? "/" + n.view : "");
      const dates = n.oldDate || n.newDate
        ? `<span class="notif-dates">Deadline changed: <s>${Edu.fmtDate(Edu.dateFromKey(n.oldDate))}</s> → <b>${Edu.fmtDate(Edu.dateFromKey(n.newDate))}</b></span>`
        : "";
      return `<button class="notif-row ${n.read ? "" : "unread"}" data-act="open-notif" data-id="${n.id}" ${target ? `data-to="${esc(target)}"` : ""}>
        <span class="notif-dot"></span>
        <span class="notif-main">
          <span class="notif-title">${esc(n.title)}${n.category ? ` <span class="notif-cat">${esc(n.category)}</span>` : ""}</span>
          <span class="notif-msg">${esc(n.msg)}</span>
          ${dates}
          <span class="notif-time">${Edu.fmtDate(Edu.dateFromKey(n.time))}${target ? " · opens " + esc(target) : ""}</span>
        </span>
      </button>`;
    }).join("");
    const muteChips = (Edu.notifCategories || []).map(function(c){
      const on = prefs.muted.indexOf(c) === -1;
      return `<button class="chip ${on ? "active" : ""}" data-act="mute-notif" data-val="${esc(c)}" aria-pressed="${on}">${on ? "" : "🔇 "}${esc(c)}</button>`;
    }).join("");
    const perm = (window.Notification && Notification.permission) || "unsupported";
    const unreadCount = items.filter(function(n){ return !n.read; }).length;
    showModal(`
      <div class="modal-title">Notifications</div>
      <div class="modal-sub">${unreadCount} unread · ${items.length} shown${hidden ? " · " + hidden + " muted" : ""} · each opens the exact record</div>
      <div class="notif-prefs">
        <div class="notif-prefs-row"><span class="muted small">Categories</span>${muteChips}</div>
        <div class="notif-prefs-row"><label class="muted small" for="digestPref">Delivery</label>
          <select id="digestPref" data-act="digest-pref">
            ${["instant","daily","weekly"].map(function(d){ return `<option value="${d}" ${prefs.digest === d ? "selected" : ""}>${d === "instant" ? "Instant" : d === "daily" ? "Daily digest" : "Weekly digest"}</option>`; }).join("")}
          </select>
        </div>
      </div>
      <div class="notif-list">${rows || '<div class="empty">No notifications yet.</div>'}</div>
      <div class="modal-foot" style="justify-content:space-between">
        <button class="btn btn-ghost btn-sm" data-act="read-all-notifs" ${unreadCount ? "" : "disabled"}>${unreadCount ? "Mark all read" : "All read ✓"}</button>
        ${perm === "granted"
          ? `<span class="pill green">Browser notifications on</span>`
          : perm === "denied"
            ? `<span class="pill red">Browser notifications blocked</span>`
            : `<button class="btn btn-primary btn-sm" data-act="enable-notifs">Enable notifications</button>`}
      </div>`);
  }

  function openProfile(){
    const loginRec = (Edu.logins || {})[Edu.session ? Edu.session.usn : ""];
    const u = Edu.user;
    const usn = (Edu.session && Edu.session.usn) || u.usn;
    const row = function(label, value){ return `<div class="profile-row"><span class="muted">${label}</span><b>${esc(value)}</b></div>`; };
    showModal(`
      <div class="profile-head">
        <div class="avatar profile-avatar">${esc(initials(u.name))}</div>
        <div><div class="modal-title">${esc(u.name)}</div><div class="modal-sub">${esc(u.branch)} · ${esc(u.semester)}</div></div>
      </div>
      <div class="profile-block" style="margin-bottom:14px">
        ${row("Student ID", u.studentId || "STU-DEMO-01")}
        ${row("Name", u.name)}
        ${row("Date of Birth", u.dob ? Edu.fmtDate(Edu.dateFromKey(u.dob)) : "—")}
        ${row("Email", u.email)}
        ${row("Phone", u.phone)}
        ${row("Sign-ins on this device", loginRec ? loginRec.count : 1)}
      </div>
      <div class="muted-note">Your USN is used only to sign in; it isn’t shown here. Student ID, name and login identifier are set by the college office.</div>
      <div class="profile-block">
        <div class="profile-section-title">Manage account</div>
        <form id="form-profile" data-type="profile" class="form-grid" style="margin-top:12px">
          <div class="form-grid-2">
            <div class="field"><label>Email</label><input name="email" type="email" value="${esc(u.email)}" required/></div>
            <div class="field"><label>Phone</label><input name="phone" value="${esc(u.phone)}" required/></div>
            <div class="field"><label>Name (locked)</label><input value="${esc(u.name)}" disabled/></div>
            <div class="field"><label>Student ID (locked)</label><input value="${esc(u.studentId || "STU-DEMO-01")}" disabled/></div>
          </div>
          <div class="muted-note">Name, Student ID and login identifier can only be changed by the college office. Only email and phone are editable.</div>
          <div class="modal-foot">
            <button class="btn btn-ghost" type="button" data-act="logout">Log out</button>
            <button class="btn btn-primary" type="submit">Save changes</button>
          </div>
        </form>
      </div>`);
  }

  /* ---------------- toasts ---------------- */
  function toast(msg){
    const wrap = document.getElementById("toastRoot");
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<div class="t-ico" style="background:rgba(139,92,246,.16);color:#a78bfa">✓</div><div>' + esc(msg) + "</div>";
    wrap.appendChild(t);
    setTimeout(function(){ t.style.opacity = "0"; setTimeout(function(){ t.remove(); }, 300); }, 2600);
  }

  /* ---------------- modal ---------------- */
  function openModal(type){
    let html = "";
    if(type === "internal-edit"){
      const edit = Edu.state.editInternal || {};
      const comp = ((Edu.internals[edit.sub] || []).find(function(c){ return c.id === edit.id; })) || {};
      html = `<div class="modal-title">Correct internal mark</div><div class="modal-sub">${esc(edit.sub || "")} · ${esc(comp.name || "")} · currently ${comp.status === "pending" ? "pending" : (comp.score + "/" + comp.max)}</div>
        <form id="form-internal" class="form-grid" data-type="internal-edit">
          <div class="form-grid-2">
            <div class="field"><label>Score</label><input name="score" type="number" min="0" max="${comp.max || 100}" value="${comp.score == null ? "" : comp.score}" required/></div>
            <div class="field"><label>Status</label><select name="status">${["published","absent","exempt","zero","pending"].map(function(s){ return `<option value="${s}" ${comp.status === s ? "selected" : ""}>${s}</option>`; }).join("")}</select></div>
          </div>
          <div class="field"><label>Reason (recorded in history)</label><input name="note" required placeholder="e.g. IA-2 revalued from 13 to 15"/></div>
          <div class="modal-foot"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-primary">Save correction</button></div>
        </form>`;
    } else if(type === "assignment"){
      html = `<div class="modal-title">New Assignment</div><div class="modal-sub">Add a task to your tracker</div>
        <form id="form-assignment" class="form-grid" data-type="assignment">
          <div class="field"><label>Title</label><input name="title" required placeholder="e.g. Physics Lab Report"/></div>
          <div class="field"><label>Subject</label><select name="subject">${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(s)}">${esc(s)}</option>`; }).join("")}</select></div>
          <div class="field"><label>Due Date</label><input name="due" type="date" required/></div>
          <div class="field"><label>Points</label><input name="points" type="number" min="1" value="20"/></div>
          <div class="modal-foot"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-primary">Create</button></div>
        </form>`;
    } else if(type === "marks"){
      html = `<div class="modal-title">Add / Update Marks</div><div class="modal-sub">Record a new exam score</div>
        <form id="form-marks" class="form-grid" data-type="marks">
          <div class="field"><label>Subject</label><select name="subject">${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(s)}">${esc(s)}</option>`; }).join("")}</select></div>
          <div class="field"><label>Exam Name</label><input name="name" required placeholder="e.g. Midterm"/></div>
          <div class="row" style="align-items:flex-end">
            <div class="field" style="flex:1"><label>Score</label><input name="score" type="number" min="0" max="100" value="75"/></div>
            <div class="field" style="flex:1"><label>Max</label><input name="max" type="number" min="1" max="100" value="100"/></div>
          </div>
          <div class="modal-foot"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
        </form>`;
    } else if(type === "task"){
      html = `<div class="modal-title">New Task</div><div class="modal-sub">Add a task to a project</div>
        <form id="form-task" class="form-grid">
          <input type="hidden" name="project" value="${esc(Edu.state.taskProject || "")}"/>
          <div class="field"><label>Task Title</label><input name="title" required placeholder="e.g. Write unit tests"/></div>
          <div class="modal-foot"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="submit" class="btn btn-primary">Add Task</button></div>
        </form>`;
    } else if(type === "pay-fee"){
      const fee = (feeRecords() || []).find(function(x){ return x.id === Edu.state.payFeeId; });
      if(!fee) return;
      html = `<div class="modal-title">Pay Fee</div><div class="modal-sub">Demo checkout · No money is charged</div>
        <div class="card" style="margin:14px 0; padding:16px; background:rgba(139,92,246,.07); border-color:rgba(139,92,246,.25)">
          <div class="fee-title">${esc(fee.title)}</div>
          <div class="fee-meta"><span class="subject-tag">${esc(fee.category || "Fee")}</span><span>·</span><span>Due ${Edu.fmtDate(Edu.dateFromKey(fee.due))}</span></div>
          <div class="fee-amount due" style="margin-top:10px">₹${Number(fee.amount||0).toLocaleString("en-IN")}</div>
        </div>
        <div class="field"><label>Payment method</label>
          <select id="pay-method">
            <option value="upi">UPI</option>
            <option value="card">Debit / Credit Card</option>
            <option value="netbanking">Net Banking</option>
          </select>
        </div>
        <div class="modal-foot"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="confirm-pay" data-id="${esc(fee.id)}" ${serverStudent() && serviceState("fees").busy.has(fee.id) ? "disabled" : ""}>Pay ₹${Number(fee.amount||0).toLocaleString("en-IN")}</button></div>`;
    }
    const root = document.getElementById("modalRoot");
    root.innerHTML = `<div class="modal-overlay" data-act="close-modal"><div class="modal"><div class="modal-inner">${html}</div></div></div>`;
    const modalEl = root.querySelector(".modal");
    modalEl.addEventListener("click", function(ev){ ev.stopPropagation(); });
    const form = root.querySelector("form");
    if(form) form.addEventListener("submit", function(ev){ ev.preventDefault(); });
  }
  function closeModal(){
    if(modalKeyHandler){ document.removeEventListener("keydown", modalKeyHandler, true); modalKeyHandler = null; }
    document.getElementById("modalRoot").innerHTML = "";
    if(modalLastFocus && typeof modalLastFocus.focus === "function"){
      try { modalLastFocus.focus(); } catch (err) { /* element may be gone */ }
    }
    modalLastFocus = null;
  }

  /* ---------------- assignment PDF upload ---------------- */
  function readFileAsBase64(file){
    return new Promise(function(resolve, reject){
      const reader = new FileReader();
      reader.onload = function(){ const r = String(reader.result || ""); resolve(r.split(",")[1] || ""); };
      reader.onerror = function(){ reject(new Error("Could not read the file")); };
      reader.readAsDataURL(file);
    });
  }

  function setUploadProgress(id, pct){
    const box = document.getElementById("prog-" + id);
    if(!box) return;
    box.hidden = false;
    const bar = box.querySelector(".upload-bar i");
    const label = box.querySelector(".upload-pct");
    if(bar) bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
    if(label) label.textContent = Math.round(pct) + "%";
  }

  /* Write states: Draft -> Uploading -> Saved on this device -> Confirmed by server.
   * A failed upload keeps the draft (file in memory, metadata persisted) and a
   * Retry reuses the same Idempotency-Key, so reconnects never duplicate. */
  const WRITE_STATES = ["Draft", "Uploading", "Saved on this device", "Confirmed by server"];
  const pendingUploadFiles = {}; // assignmentId -> File (kept for retry)

  function writeStateMeta(state){
    if(state === "Confirmed by server") return ["green", "Confirmed by server"];
    if(state === "Saved on this device") return ["blue", "Saved on this device"];
    if(state === "Uploading") return ["amber", "Uploading…"];
    return ["neutral", "Draft"];
  }

  async function submitPdf(a, file){
    const id = a.id;
    const teacher = Edu.TEACHERS[a.subject] ? Edu.TEACHERS[a.subject].name : "your teacher";
    const key = a.submissionPendingKey; // already reserved for this attempt
    a.writeState = "Uploading";
    Edu.save();
    setView("assignments");
    setUploadProgress(id, 5);

    let b64;
    try { b64 = await readFileAsBase64(file); }
    catch (err) {
      a.writeState = "Draft";
      Edu.save();
      toast("Could not read the PDF · draft kept");
      setView("assignments");
      return;
    }
    setUploadProgress(id, 40);

    const submittedAt = new Date().toISOString();
    let backendReceipt = null;
    let backendFailed = false;
    if(window.EduAPI && EduAPI.isConfigured){
      const result = await EduAPI.submitAssignment({
        assignmentId: a.id, title: a.title, subject: a.subject,
        usn: (Edu.session && Edu.session.usn) || Edu.user.usn,
        fileName: file.name, contentType: file.type || "application/pdf",
        fileBase64: b64, teacher: teacher
      }, key);
      if(result && result.receipt){ backendReceipt = result.receipt; }
      else if(result && result.submission){ backendReceipt = { submissionId: result.submission.id, receiptId: result.submission.receiptId || result.submission.id, submittedAt: result.submission.submittedAt || submittedAt, fileName: file.name, fileId: result.submission.fileId, fileUrl: result.submission.fileUrl, size: file.size, teacher: teacher }; }
      else { backendFailed = true; }
    } else {
      backendFailed = true;
    }

    setUploadProgress(id, 90);

    a.submission = {
      file: file.name, date: Edu.todayKey(), submittedAt: (backendReceipt && backendReceipt.submittedAt) || submittedAt,
      size: file.size, teacher: teacher,
      receiptId: (backendReceipt && backendReceipt.receiptId) || ("LOCAL-" + id.toUpperCase() + "-" + Date.now()),
      backendId: backendReceipt && (backendReceipt.submissionId || backendReceipt.id || backendReceipt.receiptId),
      fileId: backendReceipt && backendReceipt.fileId, fileUrl: backendReceipt && backendReceipt.fileUrl,
      backend: backendReceipt ? "saved" : "local-only", review: "awaiting_review"
    };
    a.status = "submitted";
    a.review = a.review || "pending";
    a.writeState = backendReceipt ? "Confirmed by server" : "Saved on this device";

    if(backendReceipt){
      a.submissionPendingKey = null; // done: the key is retired
      delete pendingUploadFiles[id];
      a.submissionDraft = null;
    } else {
      // keep the draft + key for a safe retry
      a.submissionDraft = { fileName: file.name, size: file.size, key: key, at: submittedAt };
      pendingUploadFiles[id] = file;
    }
    Edu.save();

    setUploadProgress(id, 100);
    if(backendReceipt){
      notify("Assignment PDF submitted", a.title + " · sent to " + teacher, "assignments");
      toast("PDF submitted · receipt " + a.submission.receiptId);
      await hydrateFromServer();
    } else {
      toast("Saved on this device · the server did not confirm · Retry is available");
    }
    setView("assignments");
  }

  async function handlePdfSelected(e){
    const file = e.target.files && e.target.files[0];
    const id = Edu.state.uploadAssignmentId;
    if(!file || !id) return;
    if(!/\.pdf$/i.test(file.name) && file.type !== "application/pdf"){ toast("Only PDF files are accepted (name must end in .pdf)"); return; }
    if(file.size > 5 * 1024 * 1024){ toast("PDF must be 5 MB or smaller"); return; }
    if(file.size === 0){ toast("That PDF is empty"); return; }
    const a = Edu.assignments.find(function(x){ return x.id === id; });
    if(!a) return;

    // reserve ONE key per attempt; a retry reuses it
    a.submissionPendingKey = a.submissionPendingKey || ("sub-" + id + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
    a.writeState = "Draft";
    pendingUploadFiles[id] = file;
    Edu.save();
    return submitPdf(a, file);
  }

  /* Teacher: grade or request revision (role-gated in UI AND on the server). */
  async function teacherReview(id, review, el){
    const a = Edu.assignments.find(function(x){ return x.id === id; });
    if(!a) return;
    if(!isTeacher()){ toast("Teacher role required"); return; }
    const card = el.closest ? el.closest(".teacher-review") : null;
    const gradeEl = card ? card.querySelector(".review-grade") : null;
    const fbEl = card ? card.querySelector(".review-feedback") : null;
    const gradeRaw = gradeEl ? gradeEl.value.trim() : "";
    const grade = gradeRaw === "" ? null : Number(gradeRaw);
    const feedback = fbEl ? fbEl.value.trim() : "";

    // backend first when we have a real submission + token
    let saved = null;
    if(a.submission && a.submission.backendId && window.EduAPI && EduAPI.isConfigured && EduAPI.isAuthed()){
      const key = "grade-" + id + "-" + Date.now();
      // find backend submission id if we kept it; else local-only
      const r = await EduAPI.gradeSubmission(a.submission.backendId, { review: review, grade: grade, feedback: feedback }, key);
      if(r && r.submission) saved = r.submission;
    }

    a.review = review;
    a.feedback = feedback || (saved && saved.feedback) || a.feedback || "";
    if(review === "approved"){ a.status = "graded"; if(grade != null && !isNaN(grade)) a.grade = grade; }
    else if(review === "needs_revision"){ a.status = "needs_revision"; }
    else { a.status = "submitted"; }
    Edu.save();
    toast(review === "approved" ? "Graded" : (review === "needs_revision" ? "Revision requested" : "Rejected"));
    setView("assignments");
  }

  /* Pull durable submissions from the API and merge them into the local view.
   * This is what makes a receipt reopenable on another device after sign-in. */
  async function hydrateFromServer(){
    if(!(window.EduAPI && EduAPI.isConfigured && EduAPI.isAuthed())){ Edu.serverSubmissions = []; return; }
    const result = await EduAPI.getSubmissions();
    const list = (result && result.submissions) || [];
    Edu.serverSubmissions = list;
    (Edu.assignments || []).forEach(function(a){
      const mine = list.filter(function(s){ return s.assignmentId === a.id; })
        .sort(function(x,y){ return String(y.submittedAt||"").localeCompare(String(x.submittedAt||"")); });
      const sub = mine[0];
      if(!sub) return;
      a.submission = {
        file: sub.fileName,
        submittedAt: sub.submittedAt,
        receiptId: sub.receiptId || sub.id,
        backendId: sub.id,
        fileId: sub.fileId,
        fileUrl: sub.fileUrl,
        review: sub.review,
        backend: "saved"
      };
      a.feedback = sub.feedback || a.feedback || "";
      if(typeof sub.grade === "number") a.grade = sub.grade;
      if(sub.review === "needs_revision"){ a.status = "needs_revision"; a.review = "needs_revision"; }
      else if(sub.review === "approved" || sub.status === "graded"){ a.status = "graded"; a.review = "approved"; }
      else if(sub.review === "rejected"){ a.review = "rejected"; }
      else { a.status = "submitted"; }
    });
  }

  /* Teacher review queue for real API submissions (all students). */
  function renderReviewQueue(){
    if(!isTeacher()) return "";
    const subs = (Edu.serverSubmissions || []).filter(function(s){
      return s.review === "awaiting_review" || s.review === "needs_revision" || s.status === "submitted";
    });
    const rows = subs.map(function(s){
      const badgeCls = s.review === "needs_revision" ? "red" : "amber";
      return `<div class="card review-item">
        <div class="review-head">
          <div><div class="assign-title">${esc(s.title)}</div>
          <div class="assign-meta"><span class="subject-tag">${esc(s.subject)}</span><span>·</span><span>${esc(s.usn)}</span><span>·</span><span>${esc(s.fileName)}</span></div></div>
          <span class="badge ${badgeCls}"><i></i>${esc(s.review || "awaiting_review")}</span>
        </div>
        <div class="muted small">Receipt ${esc(s.receiptId || s.id)} · submitted ${esc(Edu.fmtDateTime(s.submittedAt))}</div>
        ${s.fileUrl ? `<button class="btn btn-ghost btn-sm" data-act="open-file" data-url="${esc(s.fileUrl)}">Open file</button>` : ""}
        <div class="teacher-review">
          <input class="review-grade" placeholder="Grade (optional)" inputmode="numeric" />
          <input class="review-feedback" placeholder="Feedback for the student" />
          <button class="btn btn-ghost btn-sm" data-act="review-submission" data-id="${esc(s.id)}" data-review="approved">Grade / Approve</button>
          <button class="btn btn-ghost btn-sm" data-act="review-submission" data-id="${esc(s.id)}" data-review="needs_revision">Request revision</button>
          <button class="btn btn-ghost btn-sm" data-act="review-submission" data-id="${esc(s.id)}" data-review="rejected">Reject</button>
        </div>
      </div>`;
    }).join("");
    return `<div class="card review-queue">
      <div class="card-head"><div><div class="card-title">Review queue</div><div class="card-sub">Real submissions from the API · ${subs.length} waiting</div></div><span class="badge violet">Teacher</span></div>
      ${rows || '<div class="empty">No submissions waiting for review.</div>'}
    </div>`;
  }

  async function reviewServerSubmission(id, review, el){
    if(!isTeacher()){ toast("Teacher role required"); return; }
    const card = el.closest ? el.closest(".review-item") : null;
    const gradeRaw = card && card.querySelector(".review-grade") ? card.querySelector(".review-grade").value.trim() : "";
    const feedback = card && card.querySelector(".review-feedback") ? card.querySelector(".review-feedback").value.trim() : "";
    const grade = gradeRaw === "" ? null : Number(gradeRaw);
    if(gradeRaw !== "" && (isNaN(grade) || grade < 0)){ toast("Enter a valid grade"); return; }
    const result = await EduAPI.gradeSubmission(id, { review: review, grade: grade, feedback: feedback }, "grade-" + id + "-" + Date.now());
    if(!result || !result.submission){ toast("Could not save the review"); return; }
    toast(review === "approved" ? "Graded and published" : (review === "needs_revision" ? "Revision requested" : "Submission rejected"));
    await hydrateFromServer();
    setView("assignments");
  }

  /* Authorized file open via protected API. */
  async function openProtectedFile(url){
    if(!url) return;
    if(!(window.EduAPI && EduAPI.isConfigured && EduAPI.isAuthed())){ toast("Sign in to the protected API to open this file"); return; }
    const r = await EduAPI.openFile(url);
    if(!r.ok) toast("Could not open file");
  }
/* ---------------- stat card ---------------- */
  function statCard(s){
    const icons = {
      cal: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
      award: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 1.5L22 11"/></svg>`,
      clip: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>`,
      rocket: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-1c1.08-1.62 0-5 0-5"/></svg>`
    };
    return `<a class="card stat-card ${s.to ? "clickable" : ""}" ${s.to ? `href="#${s.to}"` : ""} ${s.tip ? `title="${esc(s.tip)}"` : ""} style="--d:${s.delay}">
      <div class="stat-icon ${s.tint}">${icons[s.icon]}</div>
      <div class="stat-meta"><div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div><div class="stat-sub">${s.sub}</div>${s.formula ? `<div class="stat-formula">${s.formula}</div>` : ""}</div>
      ${s.to ? '<span class="stat-go">→</span>' : ""}
    </a>`;
  }

  function badge(status){
    const map = {
      pending: ["amber", "Due"],
      submitted: ["green", "Submitted"],
      needs_revision: ["red", "Needs revision"],
      graded: ["violet", "Graded"],
      overdue: ["red", "Overdue"]
    };
    const b = map[status] || ["neutral", status];
    return `<span class="badge ${b[0]}"><i></i>${b[1]}</span>`;
  }

  function subjectBar(sub){
    const p = Edu.subjectPercent(sub);
    const color = p>=75 ? "#10b981" : (p>=55 ? "#f59e0b" : "#f43f5e");
    return `<div class="mini-row">
      <div class="mini-head"><span>${esc(sub)}</span><b>${p}%</b></div>
      <div class="progress"><i style="width:${p}%; background:${color}"></i></div>
    </div>`;
  }

  /* ---------------- dashboard ---------------- */
  /* Where a record came from, shown next to it: Live (API), Sample (seeded
   * demo), or Saved on this device (local storage only). */
  function provPill(kind, label){
    const map = {
      live: ["prov-live", "Live", "Fetched from the college API"],
      sample: ["prov-sample", "Sample", "Synthetic demo data, not your records"],
      saved: ["prov-saved", "Saved on this device", "Stored in this browser only - not on the college server"],
      server: ["prov-live", "Live · server", "Stored on the college server and reloaded from the API"]
    };
    const m = map[kind] || map.sample;
    return `<span class="prov ${m[0]}" title="${esc(m[2])}">${esc(label || m[1])}</span>`;
  }

  function todaySection(upcoming, att){
    const next = upcoming && upcoming[0];
    const cls = Edu.nextClass ? Edu.nextClass(new Date()) : null;
    const risk = Edu.SUBJECTS.map(function(s){ return { s: s, st: Edu.subjectStats(s) }; })
      .filter(function(x){ return x.st.rate < Edu.eligibilityRules.minAttendance; })
      .sort(function(a,b){ return a.st.rate - b.st.rate; });
    const nearestExam = (Edu.seating || []).slice().sort(function(a,b){ return a.date.localeCompare(b.date); })[0];
    return `<section class="today-grid" aria-label="Today">
      <div class="card today-card">
        <div class="today-kicker">Next class</div>
        <div class="today-title">${cls ? esc(cls.subject) : "No class scheduled"}</div>
        <div class="today-sub">${cls ? esc(cls.kind) + " · " + Edu.fmtMin(cls.startMin) + "–" + Edu.fmtMin(cls.endMin) + " · Room " + esc(cls.room) + " · " + Edu.fmtDate(Edu.dateFromKey(cls.date)) : "Check the timetable with the office"}</div>
        <a class="today-go" href="#/attendance">See attendance options →</a>
      </div>
      <div class="card today-card">
        <div class="today-kicker">Nearest deadline</div>
        <div class="today-title">${next ? esc(next.title) : "Nothing due"}</div>
        <div class="today-sub">${next ? esc(next.subject) + " · due " + Edu.fmtDate(Edu.dateFromKey(next.due)) : "All caught up"}</div>
        ${next ? `<a class="today-go" href="#/assignments/${encodeURIComponent(next.id)}">Submit assignment →</a>` : `<a class="today-go" href="#/assignments">View assignments →</a>`}
      </div>
      <div class="card today-card ${risk.length ? "today-warn" : ""}">
        <div class="today-kicker">Most urgent academic risk</div>
        <div class="today-title">${risk.length ? risk[0].st.rate + "% · " + esc(risk[0].s) : att.rate + "% · on track"}</div>
        <div class="today-sub">${risk.length ? "Below the " + Edu.eligibilityRules.minAttendance + "% threshold · " + esc(risk[0].s) : "Every subject is above " + Edu.eligibilityRules.minAttendance + "%"}</div>
        <a class="today-go" href="#/attendance">${risk.length ? "See attendance options →" : "Review attendance →"}</a>
      </div>
      ${nearestExam ? `<div class="card today-card today-bright">
        <div class="today-kicker">Exam day</div>
        <div class="today-title">${esc(nearestExam.exam)}</div>
        <div class="today-sub">${Edu.fmtDate(Edu.dateFromKey(nearestExam.date))} · reporting ${esc(nearestExam.reporting || "TBA")}</div>
        <a class="today-go" href="#/seating">Find exam room →</a>
      </div>` : ""}
    </section>`;
  }

  /* Guided two-minute demo for reviewers: each step opens the real screen.
   * A reset gives the next reviewer a clean run. */
  const DEMO_STEPS = [
    { key: "risk", title: "Spot an at-risk subject", detail: "Open Attendance and look at the lowest subject or the planner.", to: "/attendance" },
    { key: "submit", title: "Submit a sample PDF", detail: "Open Assignments and submit any small PDF.", to: "/assignments" },
    { key: "teacher", title: "Switch to the teacher demo", detail: "Sign in as the sandbox teacher to review it.", action: "guided-teacher" },
    { key: "feedback", title: "Return feedback", detail: "Use the review queue: request revision or grade.", to: "/assignments" },
    { key: "notify", title: "Check the student notification", detail: "Sign back in as the student and open notifications.", action: "guided-student" }
  ];

  function renderGuidedDemo(){
    const done = Edu.demoScenario || {};
    const completed = DEMO_STEPS.filter(function(s){ return done[s.key]; }).length;
    return `<section class="card guided-demo" aria-label="Guided demo">
      <div class="card-head"><div><div class="card-title">Two-minute guided demo</div><div class="card-sub">${completed}/${DEMO_STEPS.length} done · every step uses the real screens</div></div>
        <button class="btn btn-ghost btn-sm" data-act="guided-reset">Reset demo</button></div>
      <ol class="guided-list">
        ${DEMO_STEPS.map(function(s, i){
          return `<li class="guided-step ${done[s.key] ? "done" : ""}">
            <span class="guided-num">${done[s.key] ? "✓" : i + 1}</span>
            <div class="guided-main"><div class="guided-title">${esc(s.title)}</div><div class="muted small">${esc(s.detail)}</div></div>
            <button class="btn btn-ghost btn-sm" data-act="${s.action || "guided-go"}" data-val="${s.key}" data-to="${s.to || ""}">${s.action ? "Switch" : "Open"}</button>
          </li>`;
        }).join("")}
      </ol>
      <div class="muted small">Reviewer tip: Reset clears this device's demo data and returns to the sign-in screen.</div>
    </section>`;
  }

  function needsAttentionSection(overdue, upcoming){
    const next = upcoming && upcoming[0];
    const items = [];

    if(overdue.length){
      items.push(`<a class="attention-item danger" href="#/assignments?filter=overdue" data-act="goto-filter" data-val="overdue">
        <span class="attention-icon">⚠</span>
        <span class="attention-main"><strong>${overdue.length} overdue ${overdue.length === 1 ? "assignment" : "assignments"}</strong><span class="muted small">${esc(overdue[0].title)} · ${esc(overdue[0].subject)} · was due ${Edu.fmtDate(Edu.dateFromKey(overdue[0].due))}</span></span>
        <span class="attention-go">Open overdue →</span></a>`);
    }

    if(next){
      items.push(`<a class="attention-item" href="#/assignments/${encodeURIComponent(next.id)}">
        <span class="attention-icon">📅</span>
        <span class="attention-main"><strong>Next deadline: ${esc(next.title)}</strong><span class="muted small">${esc(next.subject)} · due ${Edu.fmtDate(Edu.dateFromKey(next.due))} · ${next.points} pts</span></span>
        <span class="attention-go">Open →</span></a>`);
    }

    let blockers = [];
    try {
      const rep = eligibilityReport();
      blockers = (rep.exam || []).filter(function(x){ return !x.pass; });
    } catch(e){ blockers = []; }
    blockers.slice(0, 3).forEach(function(b){
      const route = /fee/i.test(b.name) ? "/fees" : (/attendance/i.test(b.name) ? "/attendance" : "/marks");
      items.push(`<a class="attention-item warn" href="#${route}">
        <span class="attention-icon">🚧</span>
        <span class="attention-main"><strong>Eligibility blocker</strong>
          <span class="muted small"><b>Rule:</b> ${esc(b.name)} · <b>Your record:</b> ${esc(b.detail)}</span>
          <span class="muted small"><b>Next:</b> ${esc(b.fix || "Open the relevant record")}</span></span>
        <span class="attention-go">Fix →</span></a>`);
    });

    if(!items.length){
      items.push(`<div class="attention-item ok"><span class="attention-icon">✓</span><span class="attention-main"><strong>You're all caught up</strong><span class="muted small">No overdue work, no imminent deadline, no eligibility blockers.</span></span></div>`);
    }

    return `<section class="card attention-card" aria-label="Needs attention">
      <div class="card-head"><div><div class="card-title">Needs attention</div><div class="card-sub">Act on these before anything below</div></div></div>
      <div class="attention-list">${items.join("")}</div>
    </section>`;
  }

  function renderDashboard(){
    const att = Edu.overallAttendance();
    const mk = Edu.overallMarks();
    const pending = Edu.assignments.filter(function(a){ return a.status === "pending"; });
    const overdue = pending.filter(function(a){ return a.due < Edu.todayKey(); });
    const actProjs = Edu.projects.filter(function(p){ return p.status === "active"; });
    const avgProg = actProjs.length ? Math.round(actProjs.reduce(function(s,p){ return s+p.progress; },0)/actProjs.length) : 0;

    const stats = [
      { icon:"cal", tint:"si-green", label:"Attendance", value: att.rate+"%",
        sub: att.attended+" attended of "+att.held+" · "+att.present+"P / "+att.late+"L / "+att.absent+"A" + (att.medical ? " / "+att.medical+"ML" : ""),
        formula: "rate = (P + L + ML) ÷ (P + L + ML + A)",
        tip: att.rate+"% = "+att.attended+" ÷ "+att.held+". "+Edu.ATTENDANCE_POLICY.label+".",
        delay:"0s", to:"/attendance" },
      { icon:"award", tint:"si-violet", label:"Average Marks", value: mk.avg+"%", sub: "Overall · CGPA "+Edu.academics.cgpa.toFixed(2)+" / 10", delay:"0.08s", to:"/marks" },
      { icon:"clip", tint:"si-amber", label:"Pending Assignments", value: String(pending.length),
        sub: overdue.length ? `<span class="stat-link" data-act="goto-filter" data-val="overdue">${overdue.length} overdue →</span>` : "Nothing overdue",
        delay:"0.16s", to:"/assignments" },
      { icon:"rocket", tint:"si-blue", label:"Active Projects", value: actProjs.length ? avgProg+"%" : "—", sub: actProjs.length ? "Average progress" : "No active projects", delay:"0.24s", to:"/projects" }
    ];

    const upcoming = Edu.assignments.filter(function(a){ return a.status === "pending"; }).sort(function(a,b){ return a.due.localeCompare(b.due); }).slice(0,5);
    const subjPerf = Edu.SUBJECTS.slice().sort(function(a,b){ return Edu.subjectPercent(b)-Edu.subjectPercent(a); }).slice(0,5);

    const html = `
      <div class="greet">
        <h2>Good ${Edu.timeOfDay()}, ${Edu.user.name.split(" ")[0]}!</h2>
        <p>Your academic pulse for ${Edu.fmtFull(new Date())}.</p>
        <div class="prov-row">${provPill(Edu.apiOnline ? "live" : "sample", Edu.apiOnline ? "Live API" : "Sample data")}${Edu.hadSavedState ? provPill("saved") : ""}</div>
      </div>
      ${todaySection(upcoming, att)}
      ${renderGuidedDemo()}
      <div class="stat-grid">${stats.map(statCard).join("")}</div>
      ${needsAttentionSection(overdue, upcoming)}
      <div class="dash-grid">
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">Attendance Trend</div><div class="card-sub">7-day rolling average · last 30 days</div></div>
            <span class="badge green"><i></i>${att.rate}% avg</span>
          </div>
          <div id="dashTrend"></div>
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">Overall Attendance</div><div class="card-sub">Across all subjects</div></div></div>
          <div id="dashDonut"></div>
          <div class="legend">
            <div class="legend-item"><span class="legend-dot" style="background:#10b981"></span> Present <b>${att.present}</b></div>
            <div class="legend-item"><span class="legend-dot" style="background:#f59e0b"></span> Late <b>${att.late}</b></div>
            <div class="legend-item"><span class="legend-dot" style="background:#f43f5e"></span> Absent <b>${att.absent}</b></div>
          </div>
        </div>
      </div>
      <div class="dash-grid">
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">Upcoming Deadlines</div><div class="card-sub">Next assignments to submit</div></div>
            <a class="link" data-act="nav" data-to="/assignments">View all</a>
          </div>
          <div class="deadline-list">
            ${upcoming.map(function(a){
              return `<div class="deadline-row">
                <span class="subject-tag">${esc(a.subject)}</span>
                <div class="deadline-main"><div class="deadline-title">${esc(a.title)}</div><div class="deadline-sub">Due ${Edu.fmtDate(Edu.dateFromKey(a.due))}</div></div>
                ${badge(Edu.effectiveStatus(a))}
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">Top Subjects</div><div class="card-sub">Best performing</div></div></div>
          <div class="subj-mini-list">${subjPerf.map(subjectBar).join("")}</div>
        </div>
      </div>
    `;
    return html;
  }

  /* ---------------- attendance ---------------- */
  function renderAttendance(){
    const sub = Edu.state.subject;
    const month = Edu.state.month;
    const y = month.getFullYear(), mo = month.getMonth();
    const dim = Edu.daysInMonth(y, mo);
    const startDow = Edu.firstDow(y, mo);
    const cells = [];
    for(let i=0;i<startDow;i++) cells.push({empty:true});
    for(let d=1; d<=dim; d++){
      const dk = Edu.dateKey(new Date(y, mo, d));
      const st = Edu.statusOf(sub, dk);
      cells.push({ d:d, dk:dk, st:st, future: dk > Edu.todayKey(), today: dk === Edu.todayKey() });
    }
    const stats = Edu.subjectStats(sub);
    const sel = Edu.state.selected;
    const selStatus = sel ? Edu.statusOf(sub, sel) : null;

    let grid = "";
    cells.forEach(function(c){
      if(c.empty){ grid += '<div class="cal-cell empty"></div>'; return; }
      const cls = ["cal-cell"];
      if(c.st) cls.push("st-"+c.st);
      if(c.today) cls.push("today");
      if(sel && c.dk === sel) cls.push("selected");
      if(c.future) cls.push("future");
      grid += `<div class="${cls.join(" ")}" data-act="select-date" data-sub="${esc(sub)}" data-date="${c.dk}"><span class="cal-num">${c.d}</span>${c.st ? '<span class="cal-dot"></span>' : ""}</div>`;
    });

    const rateColor = stats.rate>=75 ? "#10b981" : (stats.rate>=55 ? "#f59e0b" : "#f43f5e");
    const donutColor = rateColor;
    const selInfo = sel ? `<div class="mark-date">${Edu.fmtDate(Edu.dateFromKey(sel))} <span class="muted">· ${Edu.dayName(Edu.dateFromKey(sel))}</span></div>` : `<div class="mark-date muted">Pick a date from the calendar</div>`;
    const markPanel = isTeacher() ? `
      <div class="card mark-panel">
        <div class="mark-panel-info">${selInfo}</div>
        <div class="status-btns">
          ${["P","L","A"].map(function(st){
            const labels = { P:"Present", L:"Late", A:"Absent" };
            return `<button class="status-btn ${selStatus===st ? "sel-"+st : ""}" data-act="mark" data-sub="${esc(sub)}" data-date="${sel || ""}" data-status="${st}" ${sel ? "" : "disabled"}><span class="status-dot"></span>${labels[st]}</button>`;
          }).join("")}
        </div>
      </div>` : `
      <div class="card mark-panel">
        <div class="mark-panel-info">${selInfo}</div>
        <div class="muted small">🔒 Attendance can only be marked by teachers. Contact ${esc(teacherOf(sub))} for corrections, or raise a concern in the Help Centre.</div>
      </div>`;

    const breakdown = [
      { label:"Present", val:stats.present, color:"#10b981" },
      { label:"Late", val:stats.late, color:"#f59e0b" },
      { label:"Absent", val:stats.absent, color:"#f43f5e" },
      { label:"Medical Leave", val:stats.medical||0, color:"#3b82f6" }
    ];

    const teacher = Edu.TEACHERS[sub] || { name: "TBA", email: "" };
    return `
      <div class="stack">
        <div class="subject-chips">
          ${Edu.SUBJECTS.map(function(s){
            const st = Edu.subjectStats(s);
            const p = st.rate;
            const col = p>=75 ? "#10b981" : (p>=55 ? "#f59e0b" : "#f43f5e");
            return `<button class="chip ${s===sub ? "active" : ""}${p < Edu.eligibilityRules.minAttendance ? " below-threshold" : ""}" data-act="select-subject" data-sub="${esc(s)}"><span class="chip-dot" style="background:${col}"></span>${esc(s)}<span class="chip-pct">${p}%</span></button>`;
          }).join("")}
        </div>
        <div class="att-grid">
          <div class="card cal-card">
            <div class="cal-head">
              <div class="cal-title">${month.toLocaleDateString("en-US",{month:"long",year:"numeric"})}</div>
              <div class="cal-nav">
                <button class="icon-btn" data-act="nav-month" data-dir="-1" aria-label="Previous month">‹</button>
                <button class="btn btn-ghost btn-sm" data-act="nav-month" data-dir="0">Today</button>
                <button class="icon-btn" data-act="nav-month" data-dir="1" aria-label="Next month">›</button>
              </div>
            </div>
            <div class="cal-grid">
              ${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(function(d){ return `<div class="cal-dow">${d}</div>`; }).join("")}
              ${grid}
            </div>
            <div class="cal-foot">
              <span class="cal-legend"><span class="legend-dot" style="background:#10b981"></span> Present</span>
              <span class="cal-legend"><span class="legend-dot" style="background:#f59e0b"></span> Late</span>
              <span class="cal-legend"><span class="legend-dot" style="background:#f43f5e"></span> Absent</span>
              <span class="cal-legend"><span class="legend-dot" style="background:#3b82f6"></span> Medical Leave</span>
            </div>
          </div>
          <div class="stack" style="gap:20px">
            <div class="card">
              <div class="card-head"><div><div class="card-title">Attendance</div><div class="card-sub">${esc(sub)} · ${esc(teacher.name)}</div></div></div>
              <div id="attDonut"></div>
            </div>
            <div class="card">
              <div class="card-head"><div><div class="card-title">Status Breakdown</div><div class="card-sub">This subject</div></div></div>
              <div class="stack" style="gap:13px">
                ${breakdown.map(function(b){
                  return `<div class="mini-row">
                    <div class="mini-head"><span>${b.label}</span><b>${b.val}</b></div>
                    <div class="progress"><i style="width:${Math.round((b.val/Math.max(1,stats.total))*100)}%; background:${b.color}"></i></div>
                  </div>`;
                }).join("")}
              </div>
            </div>
          </div>
        </div>
        ${markPanel}
        <div class="card">
          <div class="card-head"><div><div class="card-title">Subject Overview</div><div class="card-sub">Aggregated stats · ${esc(teacher.name)}</div></div></div>
          <div class="att-stats-grid">
            <div class="att-stat"><div class="v">${stats.total}</div><div class="l">Classes</div></div>
            <div class="att-stat"><div class="v" style="color:#34d399">${stats.present}</div><div class="l">Present</div></div>
            <div class="att-stat"><div class="v" style="color:#fbbf24">${stats.late}</div><div class="l">Late</div></div>
            <div class="att-stat"><div class="v" style="color:#fb7185">${stats.absent}</div><div class="l">Absent</div></div>
            <div class="att-stat"><div class="v" style="color:#60a5fa">${stats.medical||0}</div><div class="l">Medical</div></div>
            <div class="att-stat"><div class="v" style="color:${rateColor}">${stats.rate}%</div><div class="l">Attendance</div></div>
          </div>
          <div class="muted-note">${esc(Edu.ATTENDANCE_POLICY.formula)}<br/>${esc(Edu.ATTENDANCE_POLICY.label)}</div>
          ${stats.rate < Edu.eligibilityRules.minAttendance ? `<div class="below-threshold-note">⚠ ${esc(sub)} is below the ${Edu.eligibilityRules.minAttendance}% threshold.</div>` : ""}
          <button class="btn btn-ghost btn-sm" style="margin-top:8px" data-act="report-correction" data-sub="${esc(sub)}">Report a correction</button>
        </div>
        <div class="card">
          <div class="card-head"><div><div class="card-title">Subject Teachers</div><div class="card-sub">Contact your subject teachers</div></div></div>
          <div class="teacher-list">
            ${Edu.SUBJECTS.map(function(s){
              const t = Edu.TEACHERS[s] || { name:"TBA", email:"" };
              return `<div class="teacher-row"><div class="teacher-main"><div class="teacher-subject">${esc(s)}</div><div class="teacher-name">${esc(t.name)}</div></div><div class="teacher-email">${esc(t.email)}</div></div>`;
            }).join("")}
          </div>
        </div>
      </div>
      ${renderAttendancePlanner()}
    `;
  }

  /* Attendance planner: recorded attendance, how many upcoming classes can be
   * missed and how many must be attended. Scenario-only - never writes records. */
  function renderAttendancePlanner(){
    const min = Edu.eligibilityRules.minAttendance;
    const today = Edu.todayKey();
    const horizon = Edu.dateKey(new Date(Date.now() + 21 * 864e5));
    const upcomingCounts = {};
    Edu.classesBetween(today, horizon).forEach(function(c){ upcomingCounts[c.subject] = (upcomingCounts[c.subject] || 0) + 1; });
    const scenario = Edu.state.planner || {};
    const rows = Edu.SUBJECTS.map(function(sub){
      const upcoming = upcomingCounts[sub] || 0;
      const plan = Edu.attendancePlan(sub, min, upcoming);
      const extraAbsent = Math.max(0, Number(scenario[sub]) || 0);
      const s = plan.recorded;
      const heldAfter = s.held + upcoming;
      const rateAfter = heldAfter > 0 ? Math.round(100 * (s.attended + Math.max(0, upcoming - extraAbsent)) / heldAfter) : 100;
      return `<div class="card planner-row ${s.rate < min ? "planner-risk" : ""}">
        <div class="planner-head">
          <div><div class="planner-subject">${esc(sub)}</div>
            <div class="muted small">Recorded ${s.rate}% · ${s.attended}/${s.held} · ${s.present}P / ${s.late}L / ${s.medical}ML / ${s.absent}A</div></div>
          <span class="badge ${s.rate >= min ? "green" : "red"}"><i></i>${s.rate >= min ? "Above" : "Below"} ${min}%</span>
        </div>
        <div class="planner-calc">
          <span><b>${upcoming}</b> classes in the next 21 days</span>
          <span>Can miss <b>${plan.canMiss}</b></span>
          <span>Must attend <b>${plan.mustAttend}</b></span>
          <span>${plan.reachable ? "Threshold reachable" : "Threshold NOT reachable even with all " + upcoming}</span>
        </div>
        <div class="planner-scenario">
          <label for="miss-${esc(sub)}">Try missing</label>
          <input id="miss-${esc(sub)}" type="range" min="0" max="${upcoming}" value="${Math.min(extraAbsent, upcoming)}" data-act="planner-miss" data-sub="${esc(sub)}" data-val="${upcoming}" />
          <span class="muted small planner-out">${extraAbsent} more absence(s) → <b>${rateAfter}%</b></span>
        </div>
      </div>`;
    }).join("");
    const policy = Edu.ATTENDANCE_POLICY;
    return `<section class="planner" aria-label="Attendance planner">
      <div class="card-head" style="margin:8px 2px 0"><div><div class="card-title">Attendance planner</div><div class="card-sub">What-if only · official records are never changed</div></div>${provPill("sample", "Sample timetable")}</div>
      <div class="card muted small" style="margin-bottom:10px"><b>How counts work:</b> ${esc(policy.formula)} · ${esc(policy.label)}</div>
      <div class="planner-grid">${rows}</div>
    </section>`;
  }

  /* ---------------- marks ---------------- */
  function renderMarks(){
    const mk = Edu.overallMarks();
    const sorted = Edu.SUBJECTS.map(function(s){
      return { sub:s, p:Edu.subjectPercent(s), m:Edu.marks[s] };
    }).sort(function(a,b){ return b.p-a.p; });
    const examCount = Object.keys(Edu.marks).reduce(function(n,s){ return n + (Edu.marks[s].exams ? Edu.marks[s].exams.length : 0); }, 0);
    const barsData = sorted.map(function(s){ return { label:s.sub, value:s.p }; });

    const subjectCards = sorted.map(function(s){
      const m = s.m;
      const d = Edu.subjectMarkDetail(s.sub);
      const g = Edu.gradeOf(s.p);
      const color = s.p>=80 ? "#10b981" : (s.p>=60 ? "#3b82f6" : "#f43f5e");
      const exams = (m.exams||[]).map(function(e){
        const ep = e.max>0 ? Math.round((100*e.score)/e.max) : 0;
        const eg = Edu.gradeOf(ep);
        return `<div class="exam-row"><span>${esc(e.name)}</span><b>${e.score}/${e.max} · ${eg.letter}</b></div>`;
      }).join("");
      return `<div class="card subj-card" style="--d:0s">
        <div class="subj-head">
          <div><div class="subj-name">${esc(s.sub)}</div><div class="card-sub">${(m.exams||[]).length} exams</div></div>
          <div class="grade-badge" style="color:${color}">${g.letter}</div>
        </div>
        <div class="subj-score-row">
          <div class="subj-score">${d.earned != null ? d.earned : (d.official ? d.official.score : 0)}<span class="subj-max">/ ${d.possible != null ? d.possible : (d.official ? d.official.max : "–")}</span></div>
          <div class="subj-pct">${d.pct}% · ${g.label} <span class="muted small">· ${d.examCount} exam(s) itemized</span></div>
        </div>
        ${d.differs ? `<div class="official-note">Official sheet total: <b>${d.official.score}/${d.official.max}</b> (${d.official.pct}%). The itemized exams above sum to ${d.earned}/${d.possible}; the difference is moderation not itemized here.</div>` : ""}
        <div class="progress"><i style="width:${s.p}%; background:${color}"></i></div>
        <div class="exam-list">${exams}</div>
        <button class="btn btn-ghost btn-sm" data-act="report-correction" data-sub="${esc(s.sub)}" data-record="${esc(s.p)}% overall">Report a correction</button>
      </div>`;
    }).join("");

    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-violet"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 1.5L22 11"/></svg></div><div class="stat-meta"><div class="stat-label">Average Marks</div><div class="stat-value">${mk.avg}%</div><div class="stat-sub">${mk.grade.letter} · ${mk.grade.label} · CGPA ${Edu.academics.cgpa.toFixed(2)} / 10</div></div></div></div>
        <div class="card stat-card"><div class="stat-icon si-green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><div class="stat-meta"><div class="stat-label">Best Subject</div><div class="stat-value">${mk.best.sub}</div><div class="stat-sub">${mk.best.p}% · ${Edu.gradeOf(mk.best.p).letter}</div></div></div></div>
        <div class="card stat-card"><div class="stat-icon si-rose"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 1.5L22 11"/></svg></div><div class="stat-meta"><div class="stat-label">Lowest Subject</div><div class="stat-value">${mk.worst.sub}</div><div class="stat-sub">${mk.worst.p}% · ${Edu.gradeOf(mk.worst.p).letter}</div></div></div></div>
      </div>
      <div class="card">
        <div class="card-head">
          <div><div class="card-title">Subject-wise Performance</div><div class="card-sub">Average percentage per subject</div></div>
          <span class="badge violet">${examCount} exams recorded</span>
        </div>
        <div id="marksBars"></div>
      </div>
      <div class="marks-grid">${subjectCards}</div>
      ${isTeacher() ? `<div class="card spread">
        <div><div class="card-title">Teacher · Add Marks</div><div class="card-sub">Record a new exam score for any subject.</div></div>
        <button class="btn btn-primary" data-act="open-modal" data-type="marks">+ Add Marks</button>
      </div>` : ""}
      <div class="card">
        <div class="card-head"><div><div class="card-title">Backlogs</div><div class="card-sub">Active papers, results awaited and cleared</div></div><span class="badge neutral">${Edu.backlogs.length} total</span></div>
        <div class="att-stats-grid">
          ${[["active","Active","#fb7185"],["pending","Pending","#fbbf24"],["cleared","Cleared","#34d399"]].map(function(k){
            const count = Edu.backlogs.filter(function(b){ return b.status === k[0]; }).length;
            return `<div class="att-stat"><div class="v" style="color:${k[2]}">${count}</div><div class="l">${k[1]}</div></div>`;
          }).join("")}
        </div>
        <div class="teacher-list" style="margin-top:14px">
          ${Edu.backlogs.map(function(b){
            const m = { active:["red","Active"], pending:["amber","Pending"], cleared:["green","Cleared"] };
            const s = m[b.status] || ["neutral", b.status];
            return `<div class="teacher-row"><div class="teacher-main"><div class="teacher-subject">${esc(b.subject)} <span class="muted small">· ${esc(b.code)}</span></div><div class="teacher-name">${esc(b.exam)}</div></div><span class="pill ${s[0]}">${s[1]}</span></div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  /* ---------------- assignments ---------------- */
  function renderAssignments(){
    const f = Edu.state.assignFilter || "all";
    const list = Edu.assignments.filter(function(a){
      const st = Edu.effectiveStatus(a);
      if(f === "all") return true;
      if(f === "approved" || f === "rejected") return a.review === f;
      if(f === "needs_revision") return st === "needs_revision" || a.review === "needs_revision";
      return st === f;
    }).sort(function(a,b){ return a.due.localeCompare(b.due); });
    const filters = [["all","All"],["pending","Due"],["submitted","Submitted"],["needs_revision","Needs revision"],["graded","Graded"],["overdue","Overdue"],["approved","Approved"],["rejected","Rejected"]];
    const rows = list.map(function(a){
      const st = Edu.effectiveStatus(a);
      const teacher = Edu.TEACHERS[a.subject] ? Edu.TEACHERS[a.subject].name : "Subject teacher";
      const submission = a.submission ? `
        <div class="assign-submission">
          <span class="pill violet">PDF · ${esc(a.submission.file || a.submission.fileName || "submission.pdf")}</span>
          ${a.submission.backend === "saved" ? provPill("server") : provPill("saved")}
          ${a.submission.fileUrl ? `<a class="pill" href="#" data-act="open-file" data-url="${esc(a.submission.fileUrl)}" data-file="${esc(a.submission.file || '')}">Open file</a>` : ""}
          <span class="pill green">${esc(teacher)} notified</span>
          <span class="muted small">Submitted ${Edu.fmtDateTime(a.submission.submittedAt || a.submission.date)}${a.submission.receiptId ? " · Receipt " + esc(a.submission.receiptId) : ""}</span>
        </div>` : "";
      const review = a.review === "approved"
        ? `<span class="badge green"><i></i>Approved</span>`
        : (a.review === "needs_revision" || a.review === "rejected")
          ? `<span class="badge red"><i></i>${a.review === "needs_revision" ? "Needs revision" : "Rejected"}</span>`
          : `<span class="badge neutral"><i></i>Awaiting review</span>`;
      const feedback = a.feedback ? `<div class="assign-feedback">💬 ${esc(a.feedback)}</div>` : "";
      const gradeInfo = st === "graded" && a.grade != null
        ? `<span class="grade-pill">${a.grade}/${a.points} · ${Edu.gradeOf((a.grade/a.points)*100).letter}</span>`
        : "";
      return `<div class="card assign-row${Edu.state.focusAssignment === a.id ? " assign-focused" : ""}" id="assign-${esc(a.id)}">
        <div class="assign-icon ai-amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg></div>
        <div class="assign-main"><div class="assign-title">${esc(a.title)}</div><div class="assign-meta"><span class="subject-tag">${esc(a.subject)}</span><span>·</span><span>Due ${Edu.fmtDate(Edu.dateFromKey(a.due))}</span><span>·</span><span>${a.points} pts</span></div>${feedback}${submission}</div>
        ${badge(st)}
        ${review}
        <div class="assign-actions">
          ${a.writeState ? (function(){ const m = writeStateMeta(a.writeState); return `<span class="pill ${m[0]}">${m[1]}</span>`; })() : ""}
          ${a.writeState === "Saved on this device" ? `<button class="btn btn-ghost btn-sm" data-act="retry-submit" data-id="${a.id}">Retry upload</button>` : ""}
          ${a.writeState === "Saved on this device" && a.submissionDraft ? `<span class="muted small">Draft kept: ${esc(a.submissionDraft.fileName)} · ${Edu.fmtDateTime(a.submissionDraft.at)}</span>` : ""}
          ${st !== "graded" ? `<button class="btn btn-primary btn-sm" data-act="submit-pdf" data-id="${a.id}">${a.submission ? "Re-submit PDF" : "Submit PDF"}</button>` : ""}
          ${st === "submitted" || st === "needs_revision" ? `<button class="btn btn-ghost btn-sm" data-act="assign-status" data-id="${a.id}" data-status="pending">Reopen</button>` : ""}
          ${gradeInfo}
        </div>
        <div class="upload-progress" id="prog-${esc(a.id)}" hidden><div class="upload-bar"><i></i></div><span class="upload-pct">0%</span></div>
        <div class="assign-submit-note muted small">Submission: single <b>PDF</b> · max <b>5 MB</b> · name ends in <b>.pdf</b> · one file. A timestamped receipt is saved and survives refresh.</div>
        ${isTeacher() && a.submission && st !== "graded" ? `
          <div class="teacher-review">
            <input class="review-grade" placeholder="Grade (optional)" inputmode="numeric" data-id="${a.id}" />
            <input class="review-feedback" placeholder="Feedback for student" data-id="${a.id}" />
            <button class="btn btn-ghost btn-sm" data-act="teacher-review" data-id="${a.id}" data-review="approved">Grade / Approve</button>
            <button class="btn btn-ghost btn-sm" data-act="teacher-review" data-id="${a.id}" data-review="needs_revision">Request revision</button>
            <button class="btn btn-ghost btn-sm" data-act="teacher-review" data-id="${a.id}" data-review="rejected">Reject</button>
          </div>` : ""}
      </div>`;
    }).join("");

    return `
      <div class="filter-row">
        ${filters.map(function(fx){ return `<button class="chip ${f === fx[0] ? "active" : ""}" data-act="assign-filter" data-val="${fx[0]}">${fx[1]}</button>`; }).join("")}
        <div style="flex:1"></div>
        ${isTeacher()
          ? `<button class="btn btn-primary" data-act="open-modal" data-type="assignment">+ New Assignment</button>`
          : `<span class="muted small">🔒 New assignments are created by teachers</span>`}
      </div>
      ${renderReviewQueue()}
      <div class="assign-list">${rows}</div>
      ${list.length === 0 ? '<div class="card empty">No assignments in this view!</div>' : ""}
    `;
  }

  /* ---------------- projects ---------------- */
  function renderProjects(){
    const cards = Edu.projects.map(function(p){
      const tasksDone = p.tasks ? p.tasks.filter(function(t){ return t.done; }).length : 0;
      const progress = p.tasks && p.tasks.length ? Math.round((tasksDone/p.tasks.length)*100) : p.progress;
      const statusCls = p.status === "active" ? "blue" : (p.status === "planning" ? "amber" : "green");
      const taskBtns = (p.tasks||[]).map(function(t){
        return `<button class="task ${t.done ? "done" : ""}" data-act="task" data-id="${p.id}-${t.id}"><span class="task-check">${t.done ? "✓" : "○"}</span><span class="task-name">${esc(t.title)}</span></button>`;
      }).join("");
      return `<div class="card proj-card" style="--d:0s">
        <div class="proj-head">
          <div><div class="proj-name">${esc(p.name)}</div><span class="badge ${statusCls}"><i></i>${esc(p.status)}</span></div>
          <div class="proj-pct">${progress}%</div>
        </div>
        <p class="proj-desc">${esc(p.desc)}</p>
        <div class="tech">${p.tech.map(function(t){ return `<span class="tech-tag">${esc(t)}</span>`; }).join("")}</div>
        <div class="progress"><i style="width:${progress}%"></i></div>
        <div class="proj-foot">
          <span class="proj-deadline">📅 ${Edu.fmtDate(Edu.dateFromKey(p.deadline))}</span>
          <div class="proj-members">${p.members.map(function(m){ return `<span class="proj-avatar" style="background:rgba(139,92,246,.3)">${esc(m)}</span>`; }).join("")}</div>
        </div>
        <div class="task-list">${taskBtns}</div>
      </div>`;
    }).join("");
    return `<div class="proj-grid">${cards}</div>`;
  }

  /* ---------------- server-backed student services ---------------- */
  const studentServices = {
    appointments: { load: "getAppointments", field: "appointments" },
    fees: { load: "getDemoFees", field: "fees" }
  };
  let studentServiceState = { session: null };
  let renderedPage;

  function serverStudent(){
    return Boolean(Edu.session?.verified && Edu.session.serverRole === "student");
  }

  function serviceState(page){
    if(studentServiceState.session !== Edu.session) studentServiceState = { session: Edu.session };
    return studentServiceState[page] || (studentServiceState[page] = { records: null, busy: new Set() });
  }

  function refreshStudentPage(page){
    if(renderedPage === page && isLoggedIn()) setView(page);
  }

  async function loadStudentService(page){
    if(!serverStudent()) return;
    const state = serviceState(page);
    if(state.loading || state.records) return;
    state.loading = true;
    state.error = false;
    refreshStudentPage(page);
    try{
      if(!window.EduAPI || !EduAPI.isConfigured || !EduAPI.isAuthed()) throw new Error("Session unavailable");
      const service = studentServices[page];
      const result = await EduAPI[service.load]();
      if(!Array.isArray(result?.[service.field])) throw new Error("Unexpected response");
      state.records = result[service.field];
    } catch(err){
      state.error = true;
    } finally {
      state.loading = false;
      if(state === serviceState(page)) refreshStudentPage(page);
    }
  }

  function serviceAvailability(page){
    if(!Edu.session?.verified) return "";
    if(!serverStudent()) return '<div class="card empty">This service is available to students.</div>';
    const state = serviceState(page);
    if(state.records) return "";
    return state.error
      ? '<div class="card"><p>Could not load this service. Check your connection or sign in again if your session expired.</p><button class="btn btn-ghost" data-act="reload-student-service" data-val="' + page + '">Retry</button></div>'
      : '<div class="card empty" role="status">Loading from the server…</div>';
  }

  function bookingDraft(value){
    const state = serviceState("appointments");
    const key = "edupulse.pendingAppointment." + Edu.session.usn;
    if(arguments.length === 0){
      if(state.draft === undefined){
        try { state.draft = JSON.parse(sessionStorage.getItem(key)); }
        catch(err) { state.draft = null; }
      }
      return state.draft;
    }
    state.draft = value;
    try {
      if(value) sessionStorage.setItem(key, JSON.stringify(value));
      else sessionStorage.removeItem(key);
    } catch(err) { /* The draft remains available in memory. */ }
  }

  async function writeStudentService(page, operation, button, send, apply){
    const state = serviceState(page);
    if(!state.records || state.busy.has(operation)) return;
    state.busy.add(operation);
    if(button) button.disabled = true;
    try{
      const result = await send();
      if(state === serviceState(page)) apply(result, state);
    } catch(err){
      if(state !== serviceState(page)) return;
      if(operation === "new-booking" && (err.code === "invalid_appointment" || err.code === "past_appointment" || err.code === "idempotency_conflict")){
        bookingDraft(null);
        toast(err.message);
      } else {
        toast(err.status === 401 ? "Your session expired. Sign in again to retry." : "The server did not confirm. Retry to check the result.");
      }
    } finally {
      state.busy.delete(operation);
      if(button) button.disabled = false;
      if(state === serviceState(page)) refreshStudentPage(page);
    }
  }

  function sendBooking(payload, button){
    if(serviceState("appointments").busy.has("new-booking")) return;
    let draft = bookingDraft();
    if(!draft){
      if(!payload) return;
      draft = { payload: payload, key: window.crypto.randomUUID() };
      bookingDraft(draft);
    }
    const request = writeStudentService("appointments", "new-booking", button,
      function(){ return EduAPI.bookAppointment(draft.payload, draft.key); },
      function(result, state){
        const booking = result.appointment;
        if(!booking?.id) throw new Error("Missing booking");
        state.records = [booking].concat(state.records.filter(function(a){ return a.id !== booking.id; }));
        bookingDraft(null);
        toast(booking.status === "cancelled" ? "Booking already cancelled" : "Booking requested · " + booking.faculty);
      });
    refreshStudentPage("appointments");
    return request;
  }

  function feeRecords(){
    return Edu.session?.verified ? serviceState("fees").records : Edu.fees;
  }

  /* ---------------- fees ---------------- */
  function renderFees(){
    const unavailable = serviceAvailability("fees");
    if(unavailable) return unavailable;
    const fees = feeRecords();
    const f = Edu.state.feesFilter || "all";
    const today = Edu.todayKey();
    function feeStatus(x){ return x.status === "paid" ? "paid" : (x.due < today ? "overdue" : "pending"); }
    const list = fees.filter(function(x){ const st = feeStatus(x); return f === "all" ? true : st === f; }).sort(function(a,b){ return a.due.localeCompare(b.due); });
    const totalDue = fees.filter(function(x){ return x.status !== "paid"; }).reduce(function(s,x){ return s + (x.amount||0); }, 0);
    const totalPaid = fees.filter(function(x){ return x.status === "paid"; }).reduce(function(s,x){ return s + (x.amount||0); }, 0);
    const pendingCount = fees.filter(function(x){ return x.status !== "paid"; }).length;
    const filters = [["all","All"],["pending","Pending"],["overdue","Overdue"],["paid","Paid"]];
    const rows = list.map(function(x){
      const st = feeStatus(x);
      const badgeMap = { pending:["amber","Pending"], overdue:["red","Overdue"], paid:["green","Paid"] };
      const b = badgeMap[st] || ["neutral", st];
      return `<div class="card fee-row">
        <div class="fee-main">
          <div class="fee-title">${esc(x.title)}</div>
          <div class="fee-meta">
            <span class="subject-tag">${esc(x.category || "Fee")}</span>
            <span>·</span>
            <span>Due ${Edu.fmtDate(Edu.dateFromKey(x.due))}</span>
            ${x.status === "paid" && x.paidOn ? `<span>·</span><span>Paid ${Edu.fmtDate(Edu.dateFromKey(x.paidOn))}</span>` : ""}
            ${x.receipt ? `<span>·</span><span>Receipt ${esc(x.receipt)}</span>` : ""}
          </div>
        </div>
        <div class="fee-side">
          <div class="fee-amount ${x.status === 'paid' ? 'paid' : 'due'}">₹${Number(x.amount||0).toLocaleString("en-IN")}</div>
          <span class="badge ${b[0]}"><i></i>${b[1]}</span>
        </div>
        <div class="fee-actions">
          ${x.status !== "paid" ? `${provPill("sample", "Demo payment")}<button class="btn btn-primary btn-sm" data-act="pay-fee" data-id="${x.id}" title="Demo checkout - no real money is charged">Pay now (demo)</button>` : `<span class="pill green">Receipt saved</span>${x.sample ? provPill("sample", "Sample receipt") : serverStudent() ? provPill("server", "Server demo receipt") : provPill("saved", "Saved on this device")}`}
        </div>
      </div>`;
    }).join("");

    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h18M3 11h18M5 7l2 10h10l2-10"/></svg></div><div class="stat-meta"><div class="stat-label">Total Due</div><div class="stat-value">₹${totalDue.toLocaleString("en-IN")}</div><div class="stat-sub">${pendingCount} item(s) pending</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><div class="stat-meta"><div class="stat-label">Total Paid</div><div class="stat-value">₹${totalPaid.toLocaleString("en-IN")}</div><div class="stat-sub">${serverStudent() ? "Demo receipts" : "Receipts saved on this device"}</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div><div class="stat-meta"><div class="stat-label">Next Due</div><div class="stat-value">${pendingCount ? Edu.fmtShort(Edu.dateFromKey(fees.filter(function(x){return x.status!=='paid';}).sort(function(a,b){return a.due.localeCompare(b.due);})[0].due)) : "—"}</div><div class="stat-sub">Stay on track to avoid late fees</div></div></div>
      </div>
      <div class="filter-row">
        ${filters.map(function(x){ return `<button class="chip ${f === x[0] ? "active" : ""}" data-act="fees-filter" data-val="${x[0]}">${x[1]}</button>`; }).join("")}
      </div>
      <div class="fee-list">${rows || '<div class="card empty">No fees in this view.</div>'}</div>
      <div class="card"><div class="muted-note">Demo checkout uses sample fees. No money is charged.</div></div>
    `;
  }

  /* ---------------- help centre ---------------- */
  function renderHelp(){
    const f = Edu.state.concernFilter || "all";
    const list = Edu.concerns.filter(function(c){ return f === "all" ? true : c.status === f; }).slice().sort(function(a,b){ return (b.created||"").localeCompare(a.created||""); });
    const filters = [["all","All"],["open","Open"],["in_review","In Review"],["resolved","Resolved"]];
    const statusBadge = function(s){
      const map = { open:["red","Open"], in_review:["amber","In Review"], resolved:["green","Resolved"] };
      const b = map[s] || ["neutral", s];
      return `<span class="badge ${b[0]}"><i></i>${b[1]}</span>`;
    };
    const rows = list.map(function(c){
      const owner = c.owner || (Edu.TEACHERS[c.subject] ? Edu.TEACHERS[c.subject].name : "Student Office");
      const history = (c.history || [{ at: c.created, status: c.status, note: "Request received", by: "Student" }]).map(function(h){
        return `<li><span class="track-dot ${h.status}"></span><span><b>${esc(h.status === "in_review" ? "In review" : h.status)}</b> · ${esc(h.note)} <span class="muted small">${esc(h.by)} · ${Edu.fmtDate(Edu.dateFromKey(h.at))}</span></span></li>`;
      }).join("");
      return `<div class="card help-row">
        <div class="help-main">
          <div class="help-title">${esc(c.category)} issue · ${esc(c.subject)} <span class="track-ref">${esc(c.ref || "EP-" + String(c.id).toUpperCase())}</span></div>
          <div class="help-meta">
            <span class="subject-tag">${esc(c.subject)}</span>
            ${c.record ? `<span>·</span><span>${esc(c.record)}</span>` : ""}
            <span>·</span><span>Owner: ${esc(owner)}</span>
            <span>·</span><span>Raised ${Edu.fmtDate(Edu.dateFromKey(c.created))}</span>
            ${c.evidence ? `<span>·</span><span>Evidence: ${esc(c.evidence)}</span>` : ""}
          </div>
          <div class="help-msg">${esc(c.message)}</div>
          ${c.response ? `<div class="help-response"><b>Response:</b> ${esc(c.response)}</div>` : `<div class="muted-note">No response yet. Your concern has been shared with the concerned teacher.</div>`}
          <details class="track-history"><summary>Status history (${(c.history || []).length || 1})</summary><ul class="track-list">${history}</ul></details>
        </div>
        ${statusBadge(c.status)}
      </div>`;
    }).join("");

    return `
      <div class="split-grid">
      <div class="card form-card">
        <div class="card-head">
          <div><div class="card-title">Raise a Concern</div><div class="card-sub">Report attendance issues, marks not updated, or any correction needed.</div></div>
        </div>
        <form id="form-concern" class="form-grid" data-type="concern">
          <div class="form-grid-2">
            <div class="field"><label>Category</label>
              <select name="category" required>
                <option value="Attendance">Attendance</option>
                <option value="Marks">Marks not updated / wrong</option>
                <option value="Assignment">Assignment</option>
                <option value="Fees">Fees</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="field"><label>Subject</label>
              <select name="subject" required>
                ${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(s)}" ${Edu.state.correctionSubject === s ? "selected" : ""}>${esc(s)} (${esc((Edu.TEACHERS[s]||{}).name || "TBA")})</option>`; }).join("")}
                <option value="General">General / Not subject-specific</option>
              </select>
            </div>
            <div class="field"><label>Record (optional)</label>
              <input name="record" value="${esc(Edu.state.correctionRecord || "")}" placeholder="e.g. Dec 3 · marked absent"/>
            </div>
            <div class="field field-span-2"><label>Describe your problem</label>
              <textarea name="message" required placeholder="Example: My attendance for Dec 3 was marked absent but I was present in class."></textarea>
            </div>
            <div class="field field-span-2"><label>Evidence (optional, PDF/JPG/PNG name)</label>
              <input name="evidence" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" />
              <div class="muted-note">Only the file name is recorded in this demo; the private file API exists but this form does not upload it yet.</div>
            </div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Submit Concern</button></div>
        </form>
      </div>
      <div class="stack" style="gap:14px">
        <div class="filter-row">
          ${filters.map(function(x){ return `<button class="chip ${f === x[0] ? "active" : ""}" data-act="concern-filter" data-val="${x[0]}">${x[1]}</button>`; }).join("")}
        </div>
        <div class="help-list">${rows || '<div class="card empty">No concerns raised yet.</div>'}</div>
      </div>
      </div>

      <div class="card">
        <div class="card-head"><div><div class="card-title">Subject Teachers</div><div class="card-sub">Reach out to the right teacher for your subject.</div></div></div>
        <div class="teacher-list">
          ${Edu.SUBJECTS.map(function(s){
            const t = Edu.TEACHERS[s] || { name:"TBA", email:"" };
            return `<div class="teacher-row"><div class="teacher-main"><div class="teacher-subject">${esc(s)}</div><div class="teacher-name">${esc(t.name)}</div></div><div class="teacher-email">${esc(t.email)}</div></div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  /* ---------------- medical certificates ---------------- */
  function renderMedical(){
    const f = Edu.state.certFilter || "all";
    const list = Edu.medicalCerts.filter(function(c){ return f === "all" ? true : c.status === f; }).slice().sort(function(a,b){ return (b.submittedOn||b.from||"").localeCompare(a.submittedOn||a.from||""); });
    const filters = [["all","All"],["pending","Pending"],["approved","Approved"],["rejected","Rejected"]];
    const statusBadge = function(s){
      const map = { pending:["amber","Pending"], approved:["green","Approved"], rejected:["red","Rejected"] };
      const b = map[s] || ["neutral", s];
      return `<span class="badge ${b[0]}"><i></i>${b[1]}</span>`;
    };
    const rows = list.map(function(c){
      return `<div class="card cert-row">
        <div class="cert-main">
          <div class="cert-title">${esc(c.reason || "Medical certificate")}</div>
          <div class="cert-meta">
            <span class="subject-tag">${esc(c.subject || "All Subjects")}</span>
            <span>·</span><span>${Edu.fmtDate(Edu.dateFromKey(c.from))} to ${Edu.fmtDate(Edu.dateFromKey(c.to))}</span>
            <span>·</span><span>File: ${esc(c.fileName || "uploaded")}</span>
          </div>
          <div class="cert-note">${c.note ? esc(c.note) : "Waiting for teacher review."}</div>
          ${c.reviewedBy ? `<div class="muted-note">Reviewed by ${esc(c.reviewedBy)}</div>` : ``}
        </div>
        ${statusBadge(c.status)}
        <div class="cert-actions">
          ${isTeacher() && c.status === "pending" ? `<button class="btn btn-primary btn-sm" data-act="cert-approve" data-id="${c.id}" title="Simulated teacher review - no teacher is actually involved">Approve (demo)</button><button class="btn btn-ghost btn-sm" data-act="cert-reject" data-id="${c.id}" title="Simulated teacher review">Reject (demo)</button>` : ``}
        </div>
      </div>`;
    }).join("");

    return `
      <div class="split-grid">
      <div class="card form-card">
        <div class="card-head">
          <div><div class="card-title">Upload Medical Certificate</div><div class="card-sub">Submit your certificate. Once a teacher approves it, attendance for those sick days is updated automatically to Medical Leave.</div></div>
          ${provPill("sample", "Simulated review")}
        </div>
        <form id="form-medical" class="form-grid" data-type="medical">
          <div class="form-grid-2">
            <div class="field"><label>Subject</label>
              <select name="subject">
                <option value="All Subjects">All Subjects</option>
                ${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(s)}">${esc(s)}</option>`; }).join("")}
              </select>
            </div>
            <div class="field"><label>Reason</label><input name="reason" required placeholder="e.g. Fever / Medical appointment"/></div>
            <div class="field"><label>From date</label><input name="from" type="date" required /></div>
            <div class="field"><label>To date</label><input name="to" type="date" required /></div>
            <div class="field field-span-2"><label>Certificate file (PDF/JPG/PNG)</label>
              <input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required />
              <div class="muted-note">Demo: only the file name is saved on this device. The private file API exists, but this screen does not upload the certificate yet.</div>
            </div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Submit for Approval</button></div>
        </form>
      </div>
      <div class="stack" style="gap:14px">
        <div class="filter-row">
          ${filters.map(function(x){ return `<button class="chip ${f === x[0] ? "active" : ""}" data-act="cert-filter" data-val="${x[0]}">${x[1]}</button>`; }).join("")}
        </div>
        <div class="cert-list">${rows || '<div class="card empty">No medical certificates uploaded yet.</div>'}</div>
        <div class="card"><div class="muted-note">Demo note: the Approve / Reject buttons above simulate a teacher's action. In a real deployment, teachers review certificates from a separate teacher portal, and the student cannot approve their own certificate.</div></div>
      </div>
      </div>
    `;
  }

  /* ---------------- notes ---------------- */
  function renderNotes(){
    const sub = Edu.state.notesSubject || Edu.SUBJECTS[0];
    const list = Edu.notes.filter(function(n){ return n.subject === sub; });
    const typeCls = function(t){ return t === "PDF" ? "red" : (t === "PPTX" ? "amber" : "blue"); };
    const cards = list.map(function(n){
      return `<div class="card note-card">
        <div class="note-icon">${esc((n.type || "FILE").slice(0, 4))}</div>
        <div class="note-main">
          <div class="note-title">${esc(n.title)}</div>
          <div class="note-meta"><span class="pill ${typeCls(n.type)}">${esc(n.type)}</span><span>${esc(n.size)}</span><span>·</span><span>${Edu.fmtDate(Edu.dateFromKey(n.date))}</span></div>
        </div>
        <button class="btn btn-ghost btn-sm" data-act="open-note" data-id="${n.id}" title="Demo preview - no real file is stored in this build">Open (demo)</button>
      </div>`;
    }).join("");
    return `
      <div class="subject-chips">
        ${Edu.SUBJECTS.map(function(s){
          const count = Edu.notes.filter(function(n){ return n.subject === s; }).length;
          return `<button class="chip ${s===sub ? "active" : ""}" data-act="notes-subject" data-sub="${esc(s)}">${esc(s)}<span class="chip-pct">${count}</span></button>`;
        }).join("")}
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">${esc(sub)} Notes</div><div class="card-sub">Shared by ${esc(teacherOf(sub))}</div></div><span class="badge violet">${list.length} notes</span></div>
        <div class="notes-grid">${cards || '<div class="empty">No notes for this subject yet.</div>'}</div>
      </div>`;
  }

  /* ---------------- activity points ---------------- */
  function renderActivity(){
    const max = Edu.activityMax || 100;
    const approved = Edu.activityPoints.filter(function(a){ return a.status === "approved"; }).reduce(function(s,a){ return s + a.points; }, 0);
    const pending = Edu.activityPoints.filter(function(a){ return a.status === "pending"; }).reduce(function(s,a){ return s + a.points; }, 0);
    const earned = Math.min(max, approved);
    const pct = Math.round((earned / max) * 100);
    const rows = Edu.activityPoints.slice().sort(function(a,b){ return (b.from||"").localeCompare(a.from||""); }).map(function(a){
      const statusMap = { approved:["green","Approved"], pending:["amber","Pending review"], rejected:["red","Rejected"] };
      const b = statusMap[a.status] || ["neutral", a.status];
      const files = (a.files || []).map(function(f){ return `<span class="pill violet">${esc(f)}</span>`; }).join("");
      return `<div class="card cert-row">
        <div class="cert-main">
          <div class="cert-title">${esc(a.name)} <span class="muted small">· ${a.points} pts</span></div>
          <div class="cert-meta"><span>${Edu.fmtDate(Edu.dateFromKey(a.from))} → ${Edu.fmtDate(Edu.dateFromKey(a.to))}</span></div>
          <div class="cert-note">${esc(a.desc)}</div>
          <div class="assign-submission">${files}</div>
        </div>
        <span class="badge ${b[0]}"><i></i>${b[1]}</span>
      </div>`;
    }).join("");
    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-violet"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a7 7 0 0 1 7 7c0 3-2 5-3 7H8c-1-2-3-4-3-7a7 7 0 0 1 7-7zM8 19h8M9 22h6"/></svg></div><div class="stat-meta"><div class="stat-label">Activity Points</div><div class="stat-value">${earned} / ${max}</div><div class="stat-sub">${pct}% completed · ${approved} pts approved</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div><div class="stat-meta"><div class="stat-label">Pending Review</div><div class="stat-value">${pending} pts</div><div class="stat-sub">${Edu.activityPoints.filter(function(a){ return a.status === "pending"; }).length} activity(ies) awaiting approval</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><div class="stat-meta"><div class="stat-label">Remaining</div><div class="stat-value">${Math.max(0, max - earned)}</div><div class="stat-sub">points to reach ${max}</div></div></div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">Progress</div><div class="card-sub">Approved activity points out of ${max}</div></div><span class="badge violet">${pct}%</span></div>
        <div class="progress" style="height:12px"><i style="width:${pct}%"></i></div>
      </div>
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Upload Activity</div><div class="card-sub">Attach your certificates or a whole folder and claim points.</div></div></div>
        <form id="form-activity" class="form-grid" data-type="activity">
          <div class="form-grid-2">
            <div class="field"><label>Activity Name</label><input name="name" required placeholder="e.g. Smart India Hackathon"/></div>
            <div class="field"><label>Points Claimed</label><input name="points" type="number" min="1" max="100" value="10" required/></div>
            <div class="field"><label>From</label><input name="from" type="date" required/></div>
            <div class="field"><label>To</label><input name="to" type="date" required/></div>
            <div class="field field-span-2"><label>Description</label><textarea name="desc" required placeholder="What did you do? What did you learn or achieve?"></textarea></div>
            <div class="field"><label>Files</label><input name="files" type="file" multiple /></div>
            <div class="field"><label>Folder</label><input name="folder" type="file" multiple webkitdirectory /></div>
          </div>
          <div class="muted-note">Only the file names are stored in this demo. A production backend would upload the files to secure storage.</div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Submit Activity</button></div>
        </form>
      </div>
      <div class="card-head" style="margin:6px 2px 0"><div class="card-title">My Activities</div><span class="badge neutral">${Edu.activityPoints.length} total</span></div>
      <div class="cert-list">${rows}</div>`;
  }

  /* ---------------- exam history ---------------- */
  function renderExams(){
    const exams = Edu.exams.slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); });
    const cgpa = Edu.cgpaFromSemesters();
    const semTiles = Edu.semesters.map(function(s){
      const st = s.sgpa != null ? ["green","Cleared"] : (s.status === "in progress" ? ["amber","In progress"] : ["neutral","Upcoming"]);
      return `<div class="sem-tile ${s.sgpa != null ? "done" : "todo"}">
        <div class="sem-head"><span class="sem-name">Sem ${s.sem}</span><span class="pill ${st[0]}">${st[1]}</span></div>
        <div class="sem-sgpa">${s.sgpa != null ? s.sgpa.toFixed(2) : "—"}${s.sgpa != null ? '<span class="sem-unit">SGPA / 10</span>' : ""}</div>
        <div class="muted small">${esc(s.year)} · ${s.credits} credits</div>
      </div>`;
    }).join("");
    const rows = exams.map(function(e){
      const g = Edu.gradeOf(parseInt(String(e.score).split("/")[0], 10) / Math.max(1, parseInt(String(e.score).split("/")[1], 10) || 100) * 100);
      return `<tr>
        <td><b>${esc(e.name)}</b><div class="muted small">${esc(e.subject)}</div></td>
        <td>${Edu.fmtDate(Edu.dateFromKey(e.date))}</td>
        <td><b>${esc(e.score)}</b></td>
        <td><span class="grade-pill">${esc(e.grade || g.letter)}</span></td>
        <td><span class="badge ${/scheduled|upcoming/i.test(e.result) ? "blue" : "green"}"><i></i>${esc(e.result)}</span></td>
      </tr>`;
    }).join("");
    return `
      <div class="card">
        <div class="card-head"><div><div class="card-title">Semester Marks</div><div class="card-sub">Sem 1 to Sem 8 · 1st year to final year</div></div><span class="badge violet">CGPA ${cgpa.toFixed(2)} / 10</span></div>
        <div class="sem-grid">${semTiles}</div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">Exam History</div><div class="card-sub">All exams from your academic record</div></div><span class="badge violet">${exams.length} exams</span></div>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Exam</th><th>Date</th><th>Score</th><th>Grade</th><th>Result</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="5" class="empty">No exams recorded.</td></tr>'}</tbody>
        </table></div>
      </div>`;
  }

  /* ---------------- proctorship timetable ---------------- */
  function renderProctorship(){
    const list = Edu.proctorship.slice().sort(function(a,b){ return (a.date||"").localeCompare(b.date||""); });
    const cards = list.map(function(p){
      return `<div class="card proctor-card">
        <div class="proctor-date"><span class="proctor-day">${Edu.dateFromKey(p.date).getDate()}</span><span class="proctor-mon">${Edu.dateFromKey(p.date).toLocaleDateString("en-US",{month:"short"})}</span></div>
        <div class="proctor-main">
          <div class="proctor-title">${esc(p.exam)}</div>
          <div class="help-meta"><span class="subject-tag">${esc(p.duty)}</span><span>·</span><span>${esc(p.time)}</span><span>·</span><span>${esc(p.room)}</span></div>
        </div>
        <span class="pill blue">${Edu.dayName(Edu.dateFromKey(p.date))}</span>
      </div>`;
    }).join("");
    return `
      <div class="card"><div class="card-head"><div><div class="card-title">Proctorship Duties</div><div class="card-sub">Invigilation roster for the coming weeks</div></div><span class="badge blue">${list.length} duties</span></div>
      <div class="muted-note" style="margin-top:-6px">Report to the exam cell 20 minutes before your duty. Bring your ID card.</div></div>
      <div class="proctor-list">${cards}</div>`;
  }

  /* ---------------- holiday list ---------------- */
  function renderHolidays(){
    const today = Edu.todayKey();
    const list = Edu.holidays.slice().sort(function(a,b){ return a.date.localeCompare(b.date); });
    const upcoming = list.filter(function(h){ return h.date >= today; });
    const past = list.filter(function(h){ return h.date < today; });
    const row = function(h){
      const d = Edu.dateFromKey(h.date);
      const typeCls = h.type === "National" ? "green" : (h.type === "Festival" ? "violet" : (h.type === "State" ? "amber" : "blue"));
      return `<div class="holiday-row ${h.date < today ? "past" : ""}">
        <div class="holiday-date"><span class="holiday-day">${d.getDate()}</span><span class="holiday-mon">${d.toLocaleDateString("en-US",{month:"short"})}</span></div>
        <div class="holiday-main"><div class="holiday-name">${esc(h.name)}</div><div class="muted small">${Edu.dayName(d)} · ${d.getFullYear()}</div></div>
        <span class="pill ${typeCls}">${esc(h.type)}</span>
        ${h.date === today ? '<span class="badge green"><i></i>Today</span>' : ""}
      </div>`;
    };
    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div><div class="stat-meta"><div class="stat-label">Upcoming Holidays</div><div class="stat-value">${upcoming.length}</div><div class="stat-sub">Plan your studies around them</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-violet"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div><div class="stat-meta"><div class="stat-label">Next Holiday</div><div class="stat-value" style="font-size:17px">${upcoming.length ? esc(upcoming[0].name) : "—"}</div><div class="stat-sub">${upcoming.length ? Edu.fmtDate(Edu.dateFromKey(upcoming[0].date)) : "No upcoming holidays"}</div></div></div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">Upcoming Holidays</div><div class="card-sub">Official college calendar</div></div></div>
        <div class="holiday-list">${upcoming.map(row).join("") || '<div class="empty">No upcoming holidays.</div>'}</div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">Past Holidays</div><div class="card-sub">Earlier this academic year</div></div></div>
        <div class="holiday-list">${past.map(row).join("") || '<div class="empty">No past holidays.</div>'}</div>
      </div>`;
  }

  /* ---------------- AI assistant ---------------- */
  function renderAssistant(){
    const msgs = Edu.chat.map(function(m){
      if(m.role === "user") return `<div class="chat-msg user"><div class="chat-bubble">${esc(m.text)}</div></div>`;
      const work = m.work && m.work.length
        ? `<div class="chat-work">${m.work.map(function(w){ return `<div class="chat-work-row"><span class="chat-work-k">${esc(w.k)}</span><span>${esc(w.v)}</span></div>`; }).join("")}</div>`
        : "";
      const link = m.link ? `<a class="chat-link" href="#${esc(m.link.to)}">${esc(m.link.label)} →</a>` : "";
      return `<div class="chat-msg bot"><div class="chat-avatar">AI</div><div class="chat-bubble">${esc(m.text)}${work}${link}${m.source ? `<div class="chat-source">Source: ${esc(m.source)}</div>` : ""}</div></div>`;
    }).join("");
    const suggestions = ["Am I eligible for exams?", "Attendance policy", "My CGPA", "Scholarship requirements", "Library rules", "My backlogs"];
    const att = Edu.overallAttendance();
    const mk = Edu.overallMarks();
    const activeBacklogs = Edu.backlogs.filter(function(b){ return b.status === "active"; }).length;
    const feeDue = Edu.fees.filter(function(f){ return f.status !== "paid"; }).reduce(function(s,f){ return s + f.amount; }, 0);
    const insights = [
      att.rate < 75 ? { cls:"red", text:"Attendance is " + att.rate + "% - below the 75% exam limit." } : { cls:"green", text:"Attendance is " + att.rate + "% - above the 75% limit." },
      activeBacklogs ? { cls:"amber", text:activeBacklogs + " active backlog(s) block placements." } : { cls:"green", text:"No active backlogs." },
      Edu.session?.verified ? { cls:"violet", text:"Official fee status is unverified." } : feeDue ? { cls:"amber", text:"₹" + feeDue.toLocaleString("en-IN") + " in sample fees is still due." } : { cls:"green", text:"All sample fees are marked paid." },
      { cls:"violet", text:"Average marks " + mk.avg + "% · CGPA " + Edu.academics.cgpa.toFixed(2) + " / 10 · SGPA " + Edu.academics.sgpa.toFixed(2) + " / 10" }
    ];
    return `
      <div class="assistant-grid">
        <div class="card chat-card">
          <div class="card-head"><div><div class="card-title">EduPulse Assistant</div><div class="card-sub">Grounded in official college documents + your academic record</div></div><span class="badge violet">Docs + you</span></div>
          <div class="chat-log" id="chatLog">
            ${msgs || `<div class="chat-msg bot"><div class="chat-avatar">AI</div><div class="chat-bubble">Hi Vignesh! Ask me about college rules (attendance, exams, fees, scholarships…), or about your own attendance, marks, CGPA and backlogs.</div></div>`}
          </div>
          <div class="chat-suggest">
            ${suggestions.map(function(s){ return `<button class="chip" data-act="chat-suggest" data-q="${esc(s)}">${esc(s)}</button>`; }).join("")}
          </div>
          <form id="form-chat" class="chat-input" data-type="chat">
            <input name="message" placeholder="Ask about attendance, exams, fees, scholarships…" autocomplete="off" required/>
            <button class="btn btn-primary" type="submit">Send</button>
          </form>
        </div>
        <div class="stack">
          <div class="card">
            <div class="card-head"><div><div class="card-title">Academic Insights</div><div class="card-sub">Your personal assistant summary</div></div></div>
            <div class="stack" style="gap:10px">
              ${insights.map(function(i){ return `<div class="insight-row"><span class="pill ${i.cls}">${i.cls === "red" ? "!" : i.cls === "amber" ? "!" : "✓"}</span><span>${esc(i.text)}</span></div>`; }).join("")}
            </div>
          </div>
          <div class="card">
            <div class="card-head"><div><div class="card-title">Known Documents</div><div class="card-sub">The assistant answers from these sources</div></div></div>
            <div class="teacher-list" style="grid-template-columns:1fr">
              ${Edu.collegeDocs.map(function(d){ return `<div class="teacher-row"><div class="teacher-main"><div class="teacher-subject">${esc(d.title)}</div><div class="teacher-name">${esc(d.category)}</div></div></div>`; }).join("")}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- question papers ---------------- */
  function renderPapers(){
    const sub = Edu.state.papersSubject || Edu.SUBJECTS[0];
    const papers = Edu.papers.filter(function(p){ return p.subject === sub; }).sort(function(a,b){ return b.year - a.year; });
    const topicMap = {};
    papers.forEach(function(p){
      p.questions.forEach(function(q){
        if(!topicMap[q.topic]) topicMap[q.topic] = { topic:q.topic, count:0, marks:0 };
        topicMap[q.topic].count++;
        topicMap[q.topic].marks += q.marks;
      });
    });
    const topics = Object.keys(topicMap).map(function(k){ return topicMap[k]; }).sort(function(a,b){ return b.count - a.count || b.marks - a.marks; });
    const maxCount = Math.max(1, ...topics.map(function(t){ return t.count; }));
    const diffCls = { Easy:"green", Medium:"amber", Hard:"red" };
    return `
      <div class="subject-chips">
        ${Edu.SUBJECTS.map(function(s){ return `<button class="chip ${s===sub ? "active" : ""}" data-act="papers-subject" data-sub="${esc(s)}">${esc(s)}<span class="chip-pct">${Edu.papers.filter(function(p){ return p.subject === s; }).length}</span></button>`; }).join("")}
      </div>
      <div class="split-grid">
        <div class="card">
          <div class="card-head"><div><div class="card-title">Topic Analysis</div><div class="card-sub">${esc(sub)} · most repeated topics across ${papers.length} papers</div></div></div>
          <div class="stack" style="gap:13px">
            ${topics.map(function(t){
              return `<div class="mini-row">
                <div class="mini-head"><span>${esc(t.topic)}</span><b>${t.count}× · ${t.marks} marks</b></div>
                <div class="progress"><i style="width:${Math.round(t.count/maxCount*100)}%"></i></div>
              </div>`;
            }).join("") || '<div class="empty">No papers yet.</div>'}
          </div>
        </div>
        <div class="stack">
          ${papers.map(function(p){
            return `<div class="card paper-card">
              <div class="card-head"><div><div class="card-title">${esc(p.exam)} · ${p.year}</div><div class="card-sub">${esc(p.subject)} · ${esc(p.code)}</div></div><span class="badge violet">${p.questions.length} questions</span></div>
              <div class="stack" style="gap:8px">
                ${p.questions.map(function(q){
                  return `<div class="paper-row"><span>${esc(q.topic)}</span><span class="pill ${diffCls[q.difficulty] || "neutral"}">${esc(q.difficulty)}</span><b>${q.marks}</b></div>`;
                }).join("")}
              </div>
            </div>`;
          }).join("") || '<div class="card empty">No papers for this subject.</div>'}
        </div>
      </div>`;
  }

  /* ---------------- eligibility ---------------- */
  function renderEligibility(){
    const rep = eligibilityReport();
    const att = Edu.overallAttendance();
    const examOk = rep.exam.every(function(x){ return x.pass; });
    const failing = rep.exam.filter(function(x){ return !x.pass; });
    // Eligible / At risk / Needs review, never a definite answer on missing data.
    const unverified = failing.filter(function(x){ return x.unverified; });
    const status = examOk ? "Eligible" : (unverified.length ? "Needs review" : (failing.length === 1 ? "At risk" : "Not eligible"));
    const statusCls = status === "Eligible" ? "green" : status === "At risk" ? "amber" : "red";
    const row = function(x){
      const label = x.pass ? "Eligible" : (x.unverified ? "Pending verification" : "Not eligible");
      const cls = x.pass ? "green" : (x.unverified ? "amber" : "red");
      return `<div class="elig-row">
        <span class="elig-mark ${x.pass ? "pass" : "fail"}">${x.pass ? "✓" : (x.unverified ? "?" : "✗")}</span>
        <div class="elig-main">
          <div class="elig-name">${esc(x.name)}</div>
          <div class="muted small"><b>Rule:</b> ${esc(x.name)} · <b>Input:</b> ${esc(x.detail)}</div>
          ${x.pass ? "" : `<div class="muted small"><b>Next:</b> ${esc(x.fix)}${x.to ? ` · <a class="track-link" href="#${esc(x.to)}">Open ${esc(x.to)} →</a>` : ""}</div>`}
        </div>
        <span class="pill ${cls}">${label}</span>
      </div>`;
    };
    const subjRows = Edu.SUBJECTS.map(function(s){
      const st = Edu.subjectStats(s);
      const ok = st.rate >= Edu.eligibilityRules.minAttendance;
      return `<div class="teacher-row"><div class="teacher-main"><div class="teacher-subject">${esc(s)}</div><div class="teacher-name">${esc(teacherOf(s))}</div></div><span class="pill ${ok ? "green" : "red"}">${st.rate}%</span></div>`;
    }).join("");
    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon ${examOk ? "si-green" : "si-rose"}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg></div><div class="stat-meta"><div class="stat-label">Exam Eligibility</div><div class="stat-value"><span class="pill ${statusCls}">${status}</span></div><div class="stat-sub">${rep.exam.filter(function(x){ return x.pass; }).length}/${rep.exam.length} criteria met${unverified.length ? " · " + unverified.length + " awaiting verification" : ""}</div></div></div>
        <div class="card stat-card"><div class="stat-icon ${att.rate >= 75 ? "si-green" : "si-amber"}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div><div class="stat-meta"><div class="stat-label">Attendance</div><div class="stat-value">${att.rate}%</div><div class="stat-sub">Minimum required: ${Edu.eligibilityRules.minAttendance}%</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-violet"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 1.5L22 11"/></svg></div><div class="stat-meta"><div class="stat-label">CGPA · SGPA (scale /10)</div><div class="stat-value">${Edu.academics.cgpa.toFixed(2)} · ${Edu.academics.sgpa.toFixed(2)}</div><div class="stat-sub">${Edu.academics.creditsEarned}/${Edu.academics.creditsTotal} credits earned</div></div></div>
      </div>
      <div class="split-grid">
        <div class="card">
          <div class="card-head"><div><div class="card-title">Semester Exam Eligibility</div><div class="card-sub">Required to receive a hall ticket</div></div><span class="badge ${examOk ? "green" : "red"}">${examOk ? "Cleared" : "Action needed"}</span></div>
          <div class="stack" style="gap:6px">${rep.exam.map(row).join("")}</div>
        </div>
        <div class="stack">
          <div class="card">
            <div class="card-head"><div><div class="card-title">CGPA / SGPA Criteria</div><div class="card-sub">Scholarship · Placement · Honors</div></div></div>
            <div class="stack" style="gap:6px">${rep.scholarship.concat(rep.placement, rep.honors).map(row).join("")}</div>
          </div>
          <div class="card">
            <div class="card-head"><div><div class="card-title">Attendance by Subject</div><div class="card-sub">75% needed in each subject</div></div></div>
            <div class="teacher-list" style="grid-template-columns:1fr">${subjRows}</div>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- resource marketplace ---------------- */
  function renderResources(){
    const rows = Edu.resources.slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); }).map(function(r){
      return `<div class="card res-card">
        <div class="res-icon">${esc((r.type || "FILE").slice(0,4).toUpperCase())}</div>
        <div class="res-main">
          <div class="res-title">${esc(r.title)}</div>
          <div class="res-meta"><span class="subject-tag">${esc(r.subject)}</span><span>·</span><span>${esc(r.type)}</span><span>·</span><span>by ${esc(r.uploader)}</span><span>·</span><span>${r.downloads} downloads</span><span>·</span><span>★ ${r.rating}</span></div>
        </div>
        <button class="btn btn-ghost btn-sm" data-act="download-resource" data-id="${r.id}">Download</button>
      </div>`;
    }).join("");
    return `
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Share a Resource</div><div class="card-sub">Upload lab notes, manuals or study material for your classmates.</div></div></div>
        <form id="form-resource" class="form-grid" data-type="resource">
          <div class="form-grid-2">
            <div class="field"><label>Title</label><input name="title" required placeholder="e.g. DBMS Lab Manual"/></div>
            <div class="field"><label>Subject</label><select name="subject">${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(s)}">${esc(s)}</option>`; }).join("")}<option value="General">General</option></select></div>
            <div class="field"><label>Type</label><select name="rtype"><option>Manual</option><option>Lab Notes</option><option>Notes</option><option>Study Material</option><option>Question Bank</option></select></div>
            <div class="field"><label>File</label><input name="file" type="file" required /></div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Share Resource</button></div>
        </form>
      </div>
      <div class="card-head" style="margin:6px 2px 0"><div class="card-title">Shared by Students</div><span class="badge neutral">${Edu.resources.length} resources</span></div>
      <div class="res-list">${rows}</div>`;
  }

  /* ---------------- developer network ---------------- */
  function initials(name){ return String(name || "?").split(" ").map(function(w){ return w[0] || ""; }).slice(0,2).join("").toUpperCase(); }

  function renderNetwork(){
    const cards = Edu.developers.map(function(d){
      return `<div class="card dev-card">
        <div class="dev-head">
          <div class="avatar dev-avatar">${esc(initials(d.name))}</div>
          <div class="dev-who"><div class="dev-name">${esc(d.name)}</div><div class="muted small">${esc(d.year)}</div></div>
        </div>
        <div class="tech">${d.skills.map(function(s){ return `<span class="tech-tag">${esc(s)}</span>`; }).join("")}</div>
        <div class="dev-looking">Looking for: <b>${esc(d.looking)}</b></div>
        <div class="dev-meta">Project: ${esc(d.project)}<br/>${esc(d.contact)}</div>
        <button class="btn ${d.joined ? "btn-ghost" : "btn-primary"} btn-sm" data-act="join-dev" data-id="${d.id}" ${d.joined ? "disabled" : ""}>${d.joined ? "Request sent ✓" : "Join project"}</button>
      </div>`;
    }).join("");
    return `
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Post a Team Opening</div><div class="card-sub">Tell others what you're building and who you need.</div></div></div>
        <form id="form-devpost" class="form-grid" data-type="devpost">
          <div class="form-grid-2">
            <div class="field"><label>Project</label><input name="project" required placeholder="e.g. Campus Event App"/></div>
            <div class="field"><label>Looking for</label><input name="looking" required placeholder="e.g. Backend developer"/></div>
            <div class="field"><label>Your skills</label><input name="skills" placeholder="React, Node.js (comma separated)"/></div>
            <div class="field"><label>Contact email</label><input name="contact" type="email" required placeholder="you@college.edu"/></div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Post Opening</button></div>
        </form>
      </div>
      <div class="dev-grid">${cards}</div>`;
  }

  /* ---------------- campus market ---------------- */
  function renderMarket(){
    const f = Edu.state.marketFilter || "all";
    const list = Edu.books.filter(function(b){ return f === "all" ? true : b.status === f; });
    const rows = list.map(function(b){
      const sold = b.status === "sold";
      return `<div class="card book-card ${sold ? "sold" : ""}">
        <div class="book-cover">${esc(b.title.split(" ").slice(0,2).join(" "))}</div>
        <div class="book-main">
          <div class="book-title">${esc(b.title)}</div>
          <div class="book-meta">${esc(b.author)} · ${esc(b.condition)} · ${esc(b.seller)}</div>
          <div class="book-meta">${esc(b.contact)}</div>
        </div>
        <div class="book-side">
          <div class="book-price">₹${Number(b.price).toLocaleString("en-IN")}</div>
          ${sold ? `<span class="pill red">Sold</span>` : `<span class="pill green">Available</span>`}
          ${!sold ? `<button class="btn btn-ghost btn-sm" data-act="mark-sold" data-id="${b.id}">Mark sold</button>` : ""}
        </div>
      </div>`;
    }).join("");
    return `
      <div class="filter-row">
        ${[["all","All"],["available","Available"],["sold","Sold"]].map(function(x){ return `<button class="chip ${f === x[0] ? "active" : ""}" data-act="market-filter" data-val="${x[0]}">${x[1]}</button>`; }).join("")}
      </div>
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Sell a Book</div><div class="card-sub">List your textbooks for other students.</div></div></div>
        <form id="form-book" class="form-grid" data-type="book">
          <div class="form-grid-2">
            <div class="field"><label>Title</label><input name="title" required placeholder="e.g. Engineering Mathematics III"/></div>
            <div class="field"><label>Author</label><input name="author" required placeholder="e.g. B.S. Grewal"/></div>
            <div class="field"><label>Price (₹)</label><input name="price" type="number" min="1" value="200" required/></div>
            <div class="field"><label>Condition</label><select name="condition"><option>Like New</option><option>Good</option><option>Fair</option></select></div>
            <div class="field"><label>Contact email</label><input name="contact" type="email" required placeholder="you@college.edu"/></div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Post Listing</button></div>
        </form>
      </div>
      <div class="book-list">${rows || '<div class="card empty">No books in this view.</div>'}</div>`;
  }

  /* ---------------- grievances ---------------- */
  function analyseGrievance(text, chosen){
    const t = String(text).toLowerCase();
    let category = chosen && chosen !== "auto" ? chosen : "Other";
    if(!chosen || chosen === "auto"){
      const map = [
        ["Harassment", /harass|ragging|abuse|threat|bully/],
        ["Infrastructure", /projector|water|light|wifi|internet|classroom|lab|broken|repair|fan|ac\b/],
        ["Academics", /marks|teacher|exam|attendance|grade|syllabus|class/],
        ["Hostel", /hostel|warden|room|mess|food/],
        ["Fees", /fee|refund|fine|payment|scholarship/]
      ];
      const hit = map.find(function(m){ return m[1].test(t); });
      if(hit) category = hit[0];
    }
    let severity = "low";
    if(/urgent|immediate|emergency|unsafe|health|harass|threat|danger|broken/.test(t)) severity = "high";
    else if(/late|delay|weeks|repeat|again|not working|unavailable/.test(t)) severity = "medium";
    return { category: category, severity: severity };
  }

  function renderGrievance(){
    const cats = {};
    const sev = { high:0, medium:0, low:0 };
    Edu.grievances.forEach(function(g){
      cats[g.category] = (cats[g.category] || 0) + 1;
      sev[g.severity] = (sev[g.severity] || 0) + 1;
    });
    const sevBadge = { high:["red","High"], medium:["amber","Medium"], low:["green","Low"] };
    const stBadge = { open:["red","Open"], in_review:["amber","In Review"], resolved:["green","Resolved"] };
    const rows = Edu.grievances.slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); }).map(function(g){
      const s = sevBadge[g.severity] || ["neutral", g.severity];
      const st = stBadge[g.status] || ["neutral", g.status];
      return `<div class="card griev-row">
        <div class="griev-main">
          <div class="griev-title">${esc(g.category)} <span class="muted small">· ${Edu.fmtDate(Edu.dateFromKey(g.date))}</span></div>
          <div class="griev-text">${esc(g.text)}</div>
        </div>
        <div class="griev-side"><span class="pill ${s[0]}">Urgency: ${s[1]}</span><span class="pill ${st[0]}">${st[1]}</span></div>
      </div>`;
    }).join("");
    return `
      <div class="split-grid">
        <div class="card form-card">
          <div class="card-head"><div><div class="card-title">Raise an Anonymous Grievance</div><div class="card-sub">No name is stored. The analyser detects the category and urgency.</div></div></div>
          <form id="form-grievance" class="form-grid" data-type="grievance">
            <div class="field"><label>What happened?</label><textarea name="text" required placeholder="Describe the issue. Example: the projector in room B-204 has been broken for two weeks."></textarea></div>
            <div class="field"><label>Category</label><select name="category"><option value="auto">Auto-detect</option><option>Infrastructure</option><option>Academics</option><option>Hostel</option><option>Fees</option><option>Harassment</option><option>Other</option></select></div>
            <div class="modal-foot"><button class="btn btn-primary" type="submit">Submit Anonymously</button></div>
          </form>
        </div>
        <div class="stack">
          <div class="card">
            <div class="card-head"><div><div class="card-title">Analyser Summary</div><div class="card-sub">Auto-categorised from all grievances</div></div><span class="badge violet">${Edu.grievances.length} reports</span></div>
            <div class="mini-row"><div class="mini-head"><span>High urgency</span><b>${sev.high}</b></div><div class="progress"><i style="width:${Math.round(sev.high/Math.max(1,Edu.grievances.length)*100)}%; background:#f43f5e"></i></div></div>
            <div class="mini-row" style="margin-top:10px"><div class="mini-head"><span>Medium urgency</span><b>${sev.medium}</b></div><div class="progress"><i style="width:${Math.round(sev.medium/Math.max(1,Edu.grievances.length)*100)}%; background:#f59e0b"></i></div></div>
            <div class="mini-row" style="margin-top:10px"><div class="mini-head"><span>Low urgency</span><b>${sev.low}</b></div><div class="progress"><i style="width:${Math.round(sev.low/Math.max(1,Edu.grievances.length)*100)}%; background:#10b981"></i></div></div>
            <div class="assign-submission" style="margin-top:14px">
              ${Object.keys(cats).map(function(c){ return `<span class="pill blue">${esc(c)} · ${cats[c]}</span>`; }).join("")}
            </div>
          </div>
          <div class="card-head" style="margin:4px 2px 0"><div class="card-title">Recent Reports</div></div>
          <div class="help-list">${rows}</div>
        </div>
      </div>`;
  }

  /* ---------------- document hub ---------------- */
  function renderDocuments(){
    const stBadge = { verified:["green","Verified"], pending:["amber","Pending"], requested:["blue","Requested"], rejected:["red","Rejected"] };
    const rows = Edu.documents.slice().sort(function(a,b){ return (b.issued||"").localeCompare(a.issued||""); }).map(function(d){
      const s = stBadge[d.status] || ["neutral", d.status];
      return `<div class="card doc-row">
        <div class="doc-icon">${esc(d.type.slice(0,4).toUpperCase())}</div>
        <div class="doc-main">
          <div class="doc-title">${esc(d.name)}</div>
          <div class="doc-meta"><span class="pill violet">${esc(d.type)}</span><span>·</span><span>Issued ${Edu.fmtDate(Edu.dateFromKey(d.issued))}</span><span>·</span><span>${esc(d.size)}</span></div>
        </div>
        <span class="pill ${s[0]}">${s[1]}</span>
        <button class="btn btn-ghost btn-sm" data-act="download-doc" data-id="${d.id}">Download</button>
      </div>`;
    }).join("");
    return `
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Request a Document</div><div class="card-sub">Certificates, NOCs, bonafides and transcripts from the office.</div></div></div>
        <form id="form-docrequest" class="form-grid" data-type="docrequest">
          <div class="form-grid-2">
            <div class="field"><label>Document type</label><select name="dtype"><option>NOC</option><option>Bonafide</option><option>Marksheet</option><option>Transcript</option><option>Transfer Certificate</option><option>Internship Certificate</option></select></div>
            <div class="field"><label>Reason</label><input name="reason" required placeholder="e.g. Industrial visit NOC"/></div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Submit Request</button></div>
        </form>
      </div>
      <div class="card-head" style="margin:6px 2px 0"><div class="card-title">My Documents</div><span class="badge neutral">${Edu.documents.length} stored</span></div>
      <div class="doc-list">${rows}</div>`;
  }

  /* ---------------- faculty appointments ---------------- */
  function renderAppointments(){
    const unavailable = serviceAvailability("appointments");
    if(unavailable) return unavailable;
    const state = serviceState("appointments");
    const appointments = serverStudent() ? state.records : Edu.appointments;
    const draft = serverStudent() ? bookingDraft() : null;
    const requester = Edu.session?.name ? "Parents of " + Edu.session.name : "Parent or guardian";
    const stMap = { confirmed:["green","Confirmed"], pending:["amber","Pending"], cancelled:["red","Cancelled"] };
    const rows = appointments.slice().sort(function(a,b){ return (a.date||"").localeCompare(b.date||""); }).map(function(a){
      const d = Edu.dateFromKey(a.date);
      const st = stMap[a.status] || ["neutral", a.status];
      return `<div class="card appt-card">
        <div class="proctor-date"><span class="proctor-day">${d.getDate()}</span><span class="proctor-mon">${d.toLocaleDateString("en-US",{month:"short"})}</span></div>
        <div class="appt-main">
          <div class="appt-title">${esc(a.faculty)} <span class="muted small">· ${esc(a.subject)}</span></div>
          <div class="appt-meta">${esc(a.purpose)} · ${esc(a.mode)} · ${esc(a.slot)}<br/>${esc(a.requester)}</div>
        </div>
        <span class="pill ${st[0]}">${st[1]}</span>
        ${a.status !== "cancelled" ? `<button class="btn btn-ghost btn-sm" data-act="cancel-appt" data-id="${esc(a.id)}" ${state.busy.has(a.id) ? "disabled" : ""}>Cancel</button>` : ""}
      </div>`;
    }).join("");
    return `
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Book an Appointment</div><div class="card-sub">Parents can request a meeting with faculty.</div></div></div>
        ${draft ? `<div role="status"><p>Booking awaiting confirmation · ${esc(draft.payload.subject)} · ${esc(draft.payload.date)} at ${esc(draft.payload.slot)}</p><button class="btn btn-primary" data-act="retry-booking" ${state.busy.has("new-booking") ? "disabled" : ""}>${state.busy.has("new-booking") ? "Requesting…" : "Retry booking"}</button></div>` : `
        <form id="form-appointment" class="form-grid" data-type="appointment">
          <div class="form-grid-2">
            <div class="field"><label>Faculty</label><select name="faculty">${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(Edu.TEACHERS[s].name)}|${esc(s)}">${esc(Edu.TEACHERS[s].name)} (${esc(s)})</option>`; }).join("")}</select></div>
            <div class="field"><label>Requested by</label><select name="requester"><option>${esc(serverStudent() ? requester : "Parents of Vignesh V")}</option></select></div>
            <div class="field"><label>Purpose</label><select name="purpose"><option>Academic advising</option><option>Project guidance</option><option>Attendance / marks discussion</option><option>Counselling</option><option>Parent-teacher meeting</option></select></div>
            <div class="field"><label>Mode</label><select name="mode"><option>In person</option><option>Online</option></select></div>
            <div class="field"><label>Date</label><input name="date" type="date" required min="${Edu.todayKey()}"/></div>
            <div class="field"><label>Time slot</label><select name="slot">${Edu.slots.map(function(s){ return `<option>${s}</option>`; }).join("")}</select></div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Request Booking</button></div>
        </form>`}
      </div>
      <div class="card-head" style="margin:6px 2px 0"><div class="card-title">My Bookings</div><span class="badge neutral">${appointments.length} total</span></div>
      <div class="appt-list">${rows}</div>`;
  }

  /* ---------------- lost & found ---------------- */
  function renderLostFound(){
    const rows = Edu.lostfound.slice().sort(function(a,b){ return (b.date||"").localeCompare(a.date||""); }).map(function(x){
      const lost = x.type === "Lost";
      return `<div class="card lf-card">
        <span class="lf-icon ${lost ? "lost" : "found"}">${lost ? "?" : "✓"}</span>
        <div class="lf-main">
          <div class="lf-title">${esc(x.item)} ${x.status === "claimed" ? '<span class="pill green">Returned</span>' : `<span class="pill ${lost ? "red" : "green"}">${lost ? "Lost" : "Found"}</span>`}</div>
          <div class="lf-meta">${esc(x.place)} · ${Edu.fmtDate(Edu.dateFromKey(x.date))} · ${esc(x.contact)}</div>
          <div class="lf-desc">${esc(x.desc)}</div>
        </div>
        ${x.status !== "claimed" ? `<button class="btn btn-ghost btn-sm" data-act="claim-lf" data-id="${x.id}">${lost ? "I found this" : "This is mine"}</button>` : ""}
      </div>`;
    }).join("");
    return `
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Report an Item</div><div class="card-sub">Lost something or found something? Post it here.</div></div></div>
        <form id="form-lostfound" class="form-grid" data-type="lostfound">
          <div class="form-grid-2">
            <div class="field"><label>Type</label><select name="ltype"><option>Lost</option><option>Found</option></select></div>
            <div class="field"><label>Item</label><input name="item" required placeholder="e.g. Black water bottle"/></div>
            <div class="field"><label>Place</label><input name="place" required placeholder="e.g. Library 2nd floor"/></div>
            <div class="field"><label>Contact</label><input name="contact" required placeholder="your email or phone"/></div>
            <div class="field field-span-2"><label>Description</label><textarea name="desc" required placeholder="Colour, brand, where you last saw it..."></textarea></div>
          </div>
          <div class="modal-foot"><button type="submit" class="btn btn-primary">Post Item</button></div>
        </form>
      </div>
      <div class="card-head" style="margin:6px 2px 0"><div class="card-title">Campus Items</div><span class="badge neutral">${Edu.lostfound.length} posts</span></div>
      <div class="lf-list">${rows}</div>`;
  }

  /* ---------------- emergency assistance ---------------- */
  function renderEmergency(){
    const contacts = Edu.emergencyContacts.map(function(c){
      const tel = String(c.number).replace(/[^0-9+]/g, "");
      return `<a class="card ec-card ${c.type === "national" ? "national" : ""}" href="tel:${esc(tel)}">
        <div class="ec-number">${esc(c.number)}</div>
        <div class="ec-label">${esc(c.label)}</div>
        <div class="ec-hint">${esc(c.hint)}</div>
        <span class="ec-call">Call</span>
      </a>`;
    }).join("");
    const reports = Edu.emergencyReports.slice().map(function(r){
      const st = r.status === "handled" ? ["green","Handled"] : ["red","Reported"];
      return `<div class="card griev-row">
        <div class="griev-main"><div class="griev-title">${esc(r.etype)} · ${esc(r.place)} <span class="muted small">· ${Edu.fmtDate(Edu.dateFromKey(r.date))}</span></div><div class="griev-text">${esc(r.desc)}</div></div>
        <span class="pill ${st[0]}">${st[1]}</span>
      </div>`;
    }).join("");
    return `
      <div class="card sos-banner">
        <div class="sos-left">
          <div class="sos-title">In an emergency, call first</div>
          <div class="sos-sub">Campus Security +91 80 2216 8100 · Ambulance 108 · Police 100</div>
        </div>
        <button class="btn sos-btn" data-act="sos" title="Simulated SOS - no real incident is reported in this build">SOS · Get help (demo)</button>
      </div>
      <div class="card unverified-note">${provPill("sample", "Sample contacts")} These campus numbers are demo data and have <b>not</b> been verified against the current college directory. Confirm them with the office before relying on them.</div>
      <div class="ec-grid">${contacts}</div>
      <div class="split-grid">
        <div class="card form-card">
          <div class="card-head"><div><div class="card-title">Report an Incident</div><div class="card-sub">Simulated: nothing is sent to security in this build.</div></div>${provPill("sample", "Demo report")}</div>
          <form id="form-emergency" class="form-grid" data-type="emergency">
            <div class="field"><label>Type</label><select name="etype"><option>Medical</option><option>Fire</option><option>Safety / Harassment</option><option>Accident</option><option>Other</option></select></div>
            <div class="field"><label>Location</label><input name="place" required placeholder="e.g. Canteen, Block C hostel"/></div>
            <div class="field"><label>What happened?</label><textarea name="desc" required placeholder="Describe the situation briefly."></textarea></div>
            <div class="modal-foot"><button class="btn btn-primary" type="submit">Report Incident</button></div>
          </form>
        </div>
        <div class="stack">
          <div class="card-head" style="margin:4px 2px 0"><div class="card-title">My Incident Reports</div></div>
          ${reports || '<div class="card empty">No incident reports yet.</div>'}
        </div>
      </div>`;
  }

  /* ---------------- sync center ---------------- */
  function syncStaleness(last){
    if(!last) return " · data may be stale";
    const hrs=(Date.now()-new Date(last).getTime())/36e5;
    if(isNaN(hrs)) return " · data may be stale";
    if(hrs < 24) return " · fresh (under 24h)";
    if(hrs < 168) return " · updated " + Math.round(hrs/24) + "d ago";
    return " · stale (not synced in " + Math.round(hrs/24) + " days)";
  }

  /* Source-specific status: Sample, Connected, Stale or Failed. */
  function sourceStatus(s){
    if(s.status === "failed" || !s.connected) return "Failed";
    if(s.status === "sample" && !s.lastImport) return "Sample";
    if(s.lastImport){
      const days = (Date.now() - new Date(s.lastImport).getTime()) / 864e5;
      return days > 7 ? "Stale" : "Connected";
    }
    return "Connected";
  }

  function renderSync(){
    const pending = Edu.syncInbox.filter(function(x){ return !x.processed; });
    const failures = Edu.syncLog.filter(function(l){ return !l.ok; });
    // The summary is derived from the individual source statuses, never typed by hand.
    const statusCounts = { Connected: 0, Sample: 0, Stale: 0, Failed: 0 };
    Edu.syncSources.forEach(function(s){ statusCounts[sourceStatus(s)]++; });
    const failedSources = Edu.syncSources.filter(function(s){ return sourceStatus(s) === "Failed"; });
    const sourceCards = Edu.syncSources.map(function(s){
      const status = sourceStatus(s);
      const cls = status === "Connected" ? "green" : status === "Stale" ? "amber" : status === "Failed" ? "red" : "neutral";
      const icon = status === "Connected" ? "✓" : status === "Stale" ? "!" : status === "Failed" ? "✕" : "·";
      const last = s.lastImport ? "Last import " + new Date(s.lastImport).toLocaleString("en-IN") : (status === "Sample" ? "Sample data - no real import yet" : "No successful import recorded");
      return `<div class="card stat-card">
        <div class="stat-icon ${status === "Connected" ? "si-green" : status === "Failed" ? "si-rose" : "si-amber"}">${icon}</div>
        <div class="stat-meta"><div class="stat-label">${esc(s.name)}</div><div class="stat-value" style="font-size:15px"><span class="pill ${cls}">${status}</span></div><div class="stat-sub">${esc(s.detail)}</div><div class="stat-sub muted small">${esc(last)}</div>${s.failure ? `<div class="stat-sub" style="color:#fb7185">${esc(s.failure)}</div>` : ""}</div>
      </div>`;
    }).join("");
    const inbox = Edu.syncInbox.map(function(x){
      return `<div class="card sync-item ${x.processed ? "done" : ""}">
        <div class="sync-item-head"><span class="pill violet">${esc(x.source)}</span><span class="muted small">${Edu.fmtDate(Edu.dateFromKey(x.received))}</span>${x.processed ? '<span class="pill green">Processed</span>' : '<span class="pill amber">New</span>'}</div>
        <div class="sync-item-title">${esc(x.title)}</div>
        <div class="sync-item-text">${esc(x.text)}</div>
      </div>`;
    }).join("");
    const log = Edu.syncLog.slice(0, 14).map(function(l){
      return `<div class="sync-log-row"><span class="pill ${l.ok ? "green" : "neutral"}">${l.ok ? "✓" : "·"}</span><div><div class="sync-log-text">${esc(l.text)}</div><div class="muted small">${esc(l.source)} · ${Edu.fmtDate(Edu.dateFromKey(l.date))}</div></div></div>`;
    }).join("");
    return `
      <div class="stat-grid">${sourceCards}</div>
      <div class="card sync-hero">
        <div class="sync-hero-main">
          <div class="card-title">Automatic academic synchronization</div>
          <div class="card-sub">Extracts deadlines, timetable changes and exam schedules from the connected sources. No manual entry.</div>
          <div class="muted-note">Updates are applied to Assignments, Exam History and Proctorship automatically.</div>
        </div>
        <div class="sync-hero-side">
          <div class="muted small"><strong>Academic sync:</strong> ${Edu.lastSync ? "last run " + new Date(Edu.lastSync).toLocaleString("en-IN") : "never run"}${syncStaleness(Edu.lastSync)} · sources: ${statusCounts.Connected} connected · ${statusCounts.Sample} sample · ${statusCounts.Stale} stale · ${statusCounts.Failed} failed · applied: assignments, exam history, proctorship ${provPill("saved", "Saved on this device")}</div>
          <div class="muted small" style="margin-top:4px"><strong>Latest attempt:</strong> ${Edu.lastSync ? new Date(Edu.lastSync).toLocaleString("en-IN") : "none recorded"} · <strong>Last successful import:</strong> ${Edu.lastSync ? new Date(Edu.lastSync).toLocaleString("en-IN") : "none"}</div>
          <div class="muted small" style="margin-top:4px"><strong>Failures:</strong> ${failedSources.length || failures.length ? [].concat(failedSources.map(function(s){ return esc(s.name) + " (" + esc(s.failure || "source unavailable") + ")"; }), failures.map(function(l){ return esc(l.text); })).slice(0,3).join(" · ") : "none"}${failedSources.length ? " · affected records: inbox items from " + failedSources.map(function(s){ return esc(s.name); }).join(", ") : ""}</div>
          <div class="muted small" style="margin-top:4px">Separate from “API contacted” in the top bar: that only means read access to the API succeeded, not that academic data was synchronised.</div>
          <button class="btn btn-primary" data-act="run-sync" ${pending.length ? "" : "disabled"}>${pending.length ? "Sync now · " + pending.length + " new" : "All synced"}</button>
          <button class="btn btn-ghost btn-sm" data-act="retry-sync" ${failures.length ? "" : "disabled"}>Retry failed</button>
        </div>
      </div>
      <div class="split-grid">
        <div class="stack">
          <div class="card-head" style="margin:4px 2px 0"><div class="card-title">Inbox</div><span class="badge neutral">${Edu.syncInbox.length} items</span>${provPill("sample", "Prepared sample")}</div>
          ${inbox}
        </div>
        <div class="stack">
          <div class="card-head" style="margin:4px 2px 0"><div class="card-title">Sync Log</div><span class="badge neutral">${Edu.syncLog.length} updates</span></div>
          <div class="card sync-log">${log || '<div class="empty">No syncs yet. Press “Sync now”.</div>'}</div>
        </div>
      </div>`;
  }

  /* ---------------- syllabus progress ---------------- */
  function renderSyllabus(){
    const totalUnits = Edu.syllabus.reduce(function(n,s){ return n + s.units.length; }, 0);
    const doneUnits = Edu.syllabus.reduce(function(n,s){ return n + s.units.filter(function(u){ return u.done; }).length; }, 0);
    const overall = totalUnits ? Math.round(doneUnits / totalUnits * 100) : 0;
    const cards = Edu.syllabus.map(function(s){
      const done = s.units.filter(function(u){ return u.done; }).length;
      const pct = Math.round(done / s.units.length * 100);
      return `<div class="card syll-card">
        <div class="card-head"><div><div class="card-title">${esc(s.subject)}</div><div class="card-sub">${esc(teacherOf(s.subject))} · ${done}/${s.units.length} units</div></div><span class="badge ${pct >= 80 ? "green" : pct >= 50 ? "amber" : "red"}">${pct}%</span></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="stack" style="gap:7px; margin-top:14px">
          ${s.units.map(function(u, i){
            return `<button class="task ${u.done ? "syll-done" : "syll-todo"}" data-act="syllabus-toggle" data-sub="${esc(s.subject)}" data-unit="${i}"><span class="task-check">${u.done ? "✓" : "✕"}</span><span class="task-name">${esc(u.name)}</span></button>`;
          }).join("")}
        </div>
      </div>`;
    }).join("");
    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-violet">%</div><div class="stat-meta"><div class="stat-label">Overall Coverage</div><div class="stat-value">${overall}%</div><div class="stat-sub">${doneUnits} of ${totalUnits} units covered</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-blue">${Edu.syllabus.length}</div><div class="stat-meta"><div class="stat-label">Subjects</div><div class="stat-value">${Edu.syllabus.length}</div><div class="stat-sub">Tracked this semester</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-amber">${totalUnits - doneUnits}</div><div class="stat-meta"><div class="stat-label">Units Remaining</div><div class="stat-value">${totalUnits - doneUnits}</div><div class="stat-sub">Plan revision accordingly</div></div></div>
      </div>
      <div class="muted-note" style="margin:0 4px">Syllabus progress is normally updated by teachers. Toggling a unit here is a demo interaction.</div>
      <div class="syll-grid">${cards}</div>`;
  }

  /* ---------------- internal marks ---------------- */
  const INTERNAL_STATUS_META = {
    published: ["green", "Published"],
    pending: ["amber", "Pending"],
    absent: ["red", "Absent · 0"],
    exempt: ["blue", "Exempt"],
    zero: ["red", "Zero (counts)"]
  };

  function renderInternals(){
    const rules = Edu.INTERNAL_RULES;
    const rows = Edu.SUBJECTS.map(function(sub){
      const comps = Edu.internals[sub] || [];
      const calc = Edu.internalTotal(comps);
      const g = Edu.gradeOf(calc.percentage);
      const componentRows = calc.lines.map(function(c){
        const meta = INTERNAL_STATUS_META[c.kind] || INTERNAL_STATUS_META.published;
        const arithmetic = c.kind === "exempt"
          ? `Excluded: weight ${c.weight} is removed from the total (100 − ${c.weight} = ${100 - c.weight} available).`
          : c.kind === "pending"
            ? `No result yet · weight ${c.weight} not counted. The total stays provisional.`
            : `(${c.effectiveScore} ÷ ${c.max}) × ${c.weight} = ${c.contribution.toFixed(2)}`;
        const historic = (c.history || []).map(function(h){
          return `<li>${esc(h.note)} <span class="muted small">· ${esc(h.by)} · ${Edu.fmtDate(Edu.dateFromKey(h.at))}</span></li>`;
        }).join("");
        return `<details class="internal-comp">
          <summary>
            <span class="ic-name">${esc(c.name)}</span>
            <span class="ic-score">${c.kind === "exempt" ? "—" : c.kind === "pending" ? "awaiting" : (c.effectiveScore + " / " + c.max)}</span>
            <span class="ic-weight">weight ${c.weight}</span>
            <span class="ic-contrib">${c.contribution == null ? "—" : "+" + c.contribution.toFixed(2)}</span>
            <span class="pill ${meta[0]}">${meta[1]}</span>
          </summary>
          <div class="ic-detail">
            <div class="ic-calc">${esc(arithmetic)}</div>
            <div class="muted small">Source: ${esc(c.source || "Internal marks sheet")}${c.publishedAt ? " · published " + Edu.fmtDate(Edu.dateFromKey(c.publishedAt)) : ""}</div>
            ${historic ? `<div class="muted small">History:</div><ul class="ic-history">${historic}</ul>` : ""}
            <div class="ic-detail-actions">
              <button class="btn btn-ghost btn-sm" data-act="report-correction" data-sub="${esc(sub)}" data-record="${esc(c.name)} · ${c.kind === "pending" ? "awaiting result" : (c.effectiveScore + "/" + c.max)}">Report a discrepancy</button>
              ${isTeacher() ? `<button class="btn btn-ghost btn-sm" data-act="internal-edit" data-sub="${esc(sub)}" data-id="${esc(c.id)}">Correct mark</button>` : ""}
            </div>
          </div>
        </details>`;
      }).join("");

      return `<div class="card internals-card">
        <div class="card-head">
          <div><div class="card-title">${esc(sub)}</div><div class="card-sub">${esc(teacherOf(sub))}</div></div>
          <div class="ic-head-badges">
            ${calc.provisional ? `<span class="pill amber" title="A component has no published result yet">Provisional</span>` : `<span class="pill green">Published</span>`}
            ${calc.provisional ? `<span class="pill neutral" title="The letter grade is only issued for a publishable result">Grade withheld</span>` : `<span class="grade-badge">${g.letter}</span>`}
          </div>
        </div>
        <div class="subj-score-row">
          <div class="subj-score">${calc.receivedPercentage.toFixed(2)}<span class="subj-max">% on marked work</span></div>
          <div class="subj-pct">${calc.earned.toFixed(2)} weighted points earned${calc.pendingWeight ? ` · ${calc.pendingWeight} points pending` : ""}${calc.exemptWeight ? ` · ${calc.exemptWeight} exempt` : ""}${calc.provisional ? ` · provisional ${calc.percentage.toFixed(2)}% if pending score 0` : ` · ${g.label}`}</div>
        </div>
        ${calc.exemptWeight ? `<div class="muted small">Exemption applied: ${calc.exemptWeight} weight removed, percentage is out of ${calc.availableWeight}.</div>` : ""}
        ${calc.provisional ? `<div class="muted small">Provisional because ${esc(calc.pendingNames.join(", "))} ${calc.pendingNames.length === 1 ? "has" : "have"} no published result (${calc.pendingWeight} weight). Received so far: ${calc.receivedPercentage.toFixed(2)}% of the weight marked. The published percentage assumes pending components score 0.</div>` : ""}
        <div class="internal-comps">${componentRows}</div>
        <details class="ic-summary">
          <summary>Show the full calculation</summary>
          <div class="ic-summary-body">
            <div>Σ contributions = ${calc.earned.toFixed(2)}</div>
            <div>Available weight = 100 − ${calc.exemptWeight} (exempt) = ${calc.availableWeight}</div>
            <div>Percentage = ${calc.earned.toFixed(2)} ÷ ${calc.availableWeight} × 100 = <b>${calc.percentage.toFixed(2)}%</b></div>
            <div class="muted small">${esc(rules.rounding)}</div>
          </div>
        </details>
      </div>`;
    }).join("");

    return `<div class="card internal-rules">
        <div class="card-head"><div><div class="card-title">How internal marks are calculated</div><div class="card-sub">${esc(rules.weights)}</div></div>${provPill("sample", "Sample data")}</div>
        <div class="muted small" style="margin-bottom:6px"><b>Formula:</b> ${esc(rules.formula)}</div>
        <div class="rule-grid">
          ${Object.keys(rules.statuses).map(function(k){
            const meta = INTERNAL_STATUS_META[k] || INTERNAL_STATUS_META.published;
            return `<div class="rule-item"><span class="pill ${meta[0]}">${meta[1]}</span><span class="muted small">${esc(rules.statuses[k])}</span></div>`;
          }).join("")}
        </div>
        <div class="muted small" style="margin-top:8px">Questioning a mark? Every component has <b>Report a discrepancy</b>; requests appear in the Help Centre tracker with a reference, owner and status history, and the server keeps an audit trail at <code>/api/audit</code>.</div>
      </div>
      ${Edu.internalAudit.length ? `<div class="card">
        <div class="card-head"><div><div class="card-title">Internal marks audit trail</div><div class="card-sub">Every correction with the before/after total</div></div><span class="badge neutral">${Edu.internalAudit.length}</span></div>
        <div class="stack" style="gap:8px">
          ${Edu.internalAudit.map(function(a){
            return `<div class="audit-row"><span class="pill violet">${esc(a.subject)} · ${esc(a.component)}</span>
              <span class="muted small">${esc(a.before.status)} ${a.before.score == null ? "" : a.before.score} → ${esc(a.after.status)} ${a.after.score == null ? "" : a.after.score} · total ${Number(a.totalBefore).toFixed(2)}% → <b>${Number(a.totalAfter).toFixed(2)}%</b> · ${esc(a.note)} <span class="muted">by ${esc(a.actor)} · ${new Date(a.at).toLocaleString("en-IN")}</span></span>
              ${a.ref ? `<button class="btn btn-ghost btn-sm" data-act="report-correction" data-sub="${esc(a.subject)}" data-record="${esc(a.component)} · case ${esc(a.ref)}">Open case ${esc(a.ref)}</button>` : ""}</div>`;
          }).join("")}
        </div>
      </div>` : ""}
      <div class="marks-grid">${rows}</div>`;
  }

  /* ---------------- exam seating locator ---------------- */
  function seatFor(usn, plan){
    let h = 0;
    for(let i = 0; i < usn.length; i++) h = (h * 31 + usn.charCodeAt(i)) | 0;
    h = Math.abs(h) || 1;
    const room = plan.rooms[h % plan.rooms.length];
    const capacity = room.rows * room.seatsPerRow;
    const seat = (h % capacity) + 1;
    const row = Math.ceil(seat / room.seatsPerRow);
    return { room: room.room, block: room.block, seat: seat, row: row };
  }

  function copyText(text, okMessage){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ toast(okMessage || "Copied"); }, function(){ toast("Could not copy"); });
    } else {
      toast("Clipboard is not available here");
    }
  }

  /* Calendar export: a minimal iCalendar event students can import. */
  function downloadExamIcs(plan){
    const [hh, mm] = String(plan.reporting || "09:00").replace(/\s?(AM|PM)$/i, "").split(":").map(Number);
    const isPm = /PM$/i.test(plan.reporting || "");
    const startHour = isPm && hh < 12 ? hh + 12 : hh;
    const d = (plan.date || Edu.todayKey()).replace(/-/g, "");
    const pad = function(n){ return String(n).padStart(2, "0"); };
    const start = d + "T" + pad(startHour) + pad(mm || 0) + "00";
    const end = d + "T" + pad(Math.min(startHour + 3, 23)) + pad(mm || 0) + "00";
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EduPulse//Exam//EN", "BEGIN:VEVENT",
      "UID:" + plan.id + "@edupulse", "DTSTART:" + start, "DTEND:" + end,
      "SUMMARY:" + plan.exam + " (" + plan.subject + ")", "LOCATION:Exam Hall",
      "DESCRIPTION:Reporting " + (plan.reporting || "TBA") + ". Bring hall ticket and ID.", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "edupulse-" + plan.id + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    toast("Calendar file downloaded");
  }

  /* Self-contained exam card: one HTML file, inline CSS, no network needed.
   * This is what makes the saved card open with the connection disconnected. */
  function standaloneExamCard(plan, usn){
    const seat = seatFor(usn || "1NH23CS294", plan);
    const updated = plan.updatedAt ? Edu.fmtDate(Edu.dateFromKey(plan.updatedAt)) : "unknown";
    const docs = (plan.documents || []).map(function(d){ return "<li>" + esc(d) + "</li>"; }).join("") || "<li>Documents not published</li>";
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(plan.exam)} · EduPulse exam card</title>
<style>
  body{margin:0;padding:24px;background:#f4f4f7;color:#111;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .card{max-width:560px;margin:0 auto;background:#fff;border-radius:14px;padding:22px;box-shadow:0 2px 10px rgba(0,0,0,.08)}
  h1{font-size:20px;margin:0 0 4px} .sub{color:#555;font-size:13px;margin-bottom:16px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
  .fact{border:1px solid #e3e3ea;border-radius:10px;padding:10px}
  .k{font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:#666;font-weight:700}
  .v{font-size:15px;font-weight:700;margin-top:2px}
  ul{margin:6px 0 0 18px;padding:0}
  .foot{margin-top:16px;font-size:12px;color:#666;border-top:1px dashed #ddd;padding-top:10px}
  .pill{display:inline-block;background:#fff4e0;color:#8a5a00;border:1px solid #f0d9a8;border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;text-transform:uppercase}
  @media print{body{background:#fff;padding:0}.card{box-shadow:none}}
</style></head>
<body>
  <div class="card">
    <span class="pill">Offline copy</span>
    <h1>${esc(plan.exam)}</h1>
    <div class="sub">${esc(plan.subject)} · ${Edu.fmtFull(Edu.dateFromKey(plan.date))}</div>
    <div class="grid">
      <div class="fact"><div class="k">Reporting</div><div class="v">${esc(plan.reporting || "Check with exam cell")}</div></div>
      <div class="fact"><div class="k">Exam time</div><div class="v">${esc(plan.time)}</div></div>
      <div class="fact"><div class="k">Room</div><div class="v">${esc(seat.room)} · Block ${esc(seat.block)}</div></div>
      <div class="fact"><div class="k">Seat</div><div class="v">Row ${seat.row} · Seat ${seat.seat}</div></div>
    </div>
    <div class="k">Bring</div><ul>${docs}</ul>
    <div class="foot">Student ${esc(usn || "")} · exam cell last updated ${esc(updated)} · ${esc(plan.updatedBy || "Exam Cell")}<br/>
    Saved ${Edu.fmtDateTime(new Date().toISOString())} · this file works without a connection. Verify details with the exam cell.</div>
  </div>
</body></html>`;
  }

  function downloadText(text, filename, type){
    const blob = new Blob([text], { type: type || "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  }

  /* One exam-day card: subject, reporting time, room, seat, documents,
   * when the exam cell last updated it, calendar export and offline copy. */
  function examDayCard(plan, usn){
    if(!plan) return "";
    const seat = seatFor(usn || "1NH23CS294", plan);
    const updated = plan.updatedAt ? Edu.fmtDate(Edu.dateFromKey(plan.updatedAt)) : "unknown";
    return `<div class="card exam-card" id="examCard">
      <div class="card-head">
        <div><div class="card-title">${esc(plan.exam)}</div><div class="card-sub">${esc(plan.subject)} · ${Edu.fmtFull(Edu.dateFromKey(plan.date))}</div></div>
        <span class="badge violet">Exam day</span>
      </div>
      <div class="exam-facts">
        <div class="exam-fact"><span class="exam-k">Reporting</span><span class="exam-v">${esc(plan.reporting || "Check with exam cell")}</span></div>
        <div class="exam-fact"><span class="exam-k">Time</span><span class="exam-v">${esc(plan.time)}</span></div>
        <div class="exam-fact"><span class="exam-k">Room</span><span class="exam-v">${esc(seat.room)} · Block ${esc(seat.block)}</span></div>
        <div class="exam-fact"><span class="exam-k">Seat</span><span class="exam-v">Row ${seat.row} · Seat ${seat.seat}</span></div>
      </div>
      <div class="exam-docs"><span class="exam-k">Bring</span>${(plan.documents || []).map(function(d){ return `<span class="pill">${esc(d)}</span>`; }).join("") || '<span class="pill amber">Documents not published</span>'}</div>
      <div class="prov-row">${provPill("sample", "Sample schedule")}${Edu.offlineExam && Edu.offlineExam.plan.id === plan.id ? provPill("saved", "Offline copy saved") : ""}</div>
      <div class="muted small">Exam cell last updated ${esc(updated)} · ${esc(plan.updatedBy || "Exam Cell")}${Edu.offlineExam && Edu.offlineExam.plan.id === plan.id ? " · offline copy saved " + Edu.fmtDateTime(Edu.offlineExam.savedAt) : ""}</div>
      <div class="exam-actions">
        <button class="btn btn-ghost btn-sm" data-act="exam-ics" data-id="${esc(plan.id)}">Add to calendar</button>
        <button class="btn btn-ghost btn-sm" data-act="exam-offline" data-id="${esc(plan.id)}">Save offline copy</button>
        <button class="btn btn-ghost btn-sm" data-act="exam-export" data-id="${esc(plan.id)}" title="Downloads a single HTML file with no external dependencies">Download card</button>
        <button class="btn btn-ghost btn-sm" data-act="print" data-print="examCard">Print</button>
        <button class="btn btn-ghost btn-sm" data-act="copy-exam" data-id="${esc(plan.id)}">Copy details</button>
      </div>
    </div>`;
  }

  function renderSeating(){
    const st = Edu.state.seating || {};
    // Reopen the saved offline copy by default (works after a refresh or offline).
    const examId = st.examId || (Edu.offlineExam && Edu.offlineExam.plan.id) || (Edu.seating[0] && Edu.seating[0].id);
    const usn = st.usn || (Edu.session && Edu.session.usn) || "";
    const plan = Edu.seating.find(function(x){ return x.id === examId; });
    const offline = Edu.offlineExam;
    const result = st.result;
    return `
      <div class="card form-card">
        <div class="card-head"><div><div class="card-title">Find Your Seat</div><div class="card-sub">Seating plans are published by the exam cell.</div></div></div>
        <form id="form-seating" class="form-grid" data-type="seating">
          <div class="form-grid-2">
            <div class="field"><label>Exam</label><select name="exam">${Edu.seating.map(function(x){ return `<option value="${x.id}" ${x.id === examId ? "selected" : ""}>${esc(x.exam)} · ${Edu.fmtShort(Edu.dateFromKey(x.date))}</option>`; }).join("")}</select></div>
            <div class="field"><label>USN</label><input name="usn" value="${esc(usn)}" required maxlength="14"/></div>
          </div>
          <div class="modal-foot"><button class="btn btn-primary" type="submit">Locate my seat</button></div>
        </form>
      </div>
      ${plan ? `<div class="card">
        <div class="card-head"><div><div class="card-title">${esc(plan.exam)}</div><div class="card-sub">${Edu.fmtFull(Edu.dateFromKey(plan.date))} · ${esc(plan.time)}</div></div><span class="badge violet">${plan.rooms.length} room(s)</span></div>
        ${result ? `<div class="seat-card">
          <div class="seat-big">${result.seat}</div>
          <div class="seat-info"><div class="seat-room">Room ${esc(result.room)} · Block ${esc(result.block)}</div><div class="muted small">Row ${result.row} · Seat ${result.seat} · USN ${esc(st.usn || "")}</div></div>
        </div>` : `<div class="muted small">Enter your USN above to see your room, row and seat.</div>`}
        <div class="teacher-list" style="grid-template-columns:1fr; margin-top:14px">
          ${plan.rooms.map(function(r){ return `<div class="teacher-row"><div class="teacher-main"><div class="teacher-subject">Room ${esc(r.room)}</div><div class="teacher-name">Block ${esc(r.block)} · ${r.rows} rows × ${r.seatsPerRow} seats</div></div><span class="pill blue">${r.rows * r.seatsPerRow} seats</span></div>`; }).join("")}
        </div>
      </div>` : ""}
      ${offline ? `<div class="card offline-banner">
        <div><b>Offline copy</b> · ${esc(offline.plan.exam)} saved ${Edu.fmtDateTime(offline.savedAt)} on this device.</div>
        <div class="offline-actions">
          <button class="btn btn-ghost btn-sm" data-act="exam-offline-open" data-id="${esc(offline.plan.id)}">Reopen</button>
          <button class="btn btn-ghost btn-sm" data-act="exam-offline-remove">Remove</button>
        </div>
      </div>` : ""}
      ${examDayCard(plan || (offline && offline.plan) || Edu.seating[0], usn)}`;
  }

  const renderers = {
    dashboard: renderDashboard,
    attendance: renderAttendance,
    marks: renderMarks,
    assignments: renderAssignments,
    projects: renderProjects,
    fees: renderFees,
    help: renderHelp,
    medical: renderMedical,
    notes: renderNotes,
    activity: renderActivity,
    exams: renderExams,
    proctorship: renderProctorship,
    holidays: renderHolidays,
    assistant: renderAssistant,
    papers: renderPapers,
    eligibility: renderEligibility,
    resources: renderResources,
    network: renderNetwork,
    market: renderMarket,
    grievance: renderGrievance,
    documents: renderDocuments,
    appointments: renderAppointments,
    lostfound: renderLostFound,
    emergency: renderEmergency,
    sync: renderSync,
    syllabus: renderSyllabus,
    internals: renderInternals,
    seating: renderSeating
  };

  function setView(name){
    const key = (TITLES[name] && renderers[name]) ? name : "dashboard";
    renderedPage = key;
    const html = renderers[key]();
    const el = document.getElementById("view");
    el.innerHTML = html;
    const t = TITLES[key];
    document.getElementById("topbarTitle").textContent = t.title;
    document.getElementById("topbarSub").textContent = t.sub;
    document.title = "EduPulse · " + t.title;
    const nav = document.getElementById("sideNav");
    const activePath = key === "dashboard" ? "/" : "/" + key;
    nav.querySelectorAll(".nav-item").forEach(function(n){
      n.classList.toggle("active", n.getAttribute("data-to") === activePath);
    });
    const dashTrend = document.getElementById("dashTrend");
    if(dashTrend){ Edu.charts.area(dashTrend, Edu.attTrend(30), { max: 100 }); }
    const dashDonut = document.getElementById("dashDonut");
    if(dashDonut){ Edu.charts.donut(dashDonut, Edu.overallAttendance().rate, { color:"#8b5cf6" }); }
    const attDonut = document.getElementById("attDonut");
    if(attDonut){
      const s = Edu.subjectStats(Edu.state.subject);
      Edu.charts.donut(attDonut, s.rate, { color: s.rate>=75 ? "#10b981" : (s.rate>=55 ? "#f59e0b" : "#f43f5e") });
    }
    const marksBars = document.getElementById("marksBars");
    if(marksBars){
      const barData = Edu.SUBJECTS.map(function(s){ return { label:s, value:Edu.subjectPercent(s) }; }).sort(function(a,b){ return b.value-a.value; });
      Edu.charts.bars(marksBars, barData);
    }
    const chatLog = document.getElementById("chatLog");
    if(chatLog) chatLog.scrollTop = chatLog.scrollHeight;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function route(){
    if(!isLoggedIn()){
      if(!document.getElementById("loginScreen")) showLogin();
      return;
    }
    updateRoleBadge();
    const h = (location.hash || "#/").replace(/^#/, "");
    const rawKey = h.replace(/^\//, "").split("?")[0] || "dashboard";
    const segments = rawKey.split("/");
    const key = segments[0] || "dashboard";
    // Individual assignment deep link: #/assignments/<id>
    if(key === "assignments" && segments[1]){
      Edu.state.focusAssignment = decodeURIComponent(segments[1]);
      Edu.state.assignFilter = null;
    } else {
      Edu.state.focusAssignment = null;
    }
    // Overdue shortcut in query: #/assignments?filter=overdue
    if(key === "assignments" && /(?:^|[?&])filter=overdue\b/.test(h)) Edu.state.assignFilter = "overdue";
    setView(key);
    if(Object.hasOwn(studentServices, key)) loadStudentService(key);
    if(key === "assignments" && Edu.state.focusAssignment){
      const el = document.getElementById("assign-" + Edu.state.focusAssignment);
      if(el && el.scrollIntoView) el.scrollIntoView({ block: "center" });
    }
  }

  /* ---------------- event delegation ---------------- */
  document.addEventListener("click", function(e){
    const actEl = e.target.closest ? e.target.closest("[data-act]") : null;
    if(!actEl) return;
    const act = actEl.getAttribute("data-act");
    const sub = actEl.getAttribute("data-sub");
    const status = actEl.getAttribute("data-status");
    const date = actEl.getAttribute("data-date");
    const dir = actEl.getAttribute("data-dir");
    const val = actEl.getAttribute("data-val");
    const to = actEl.getAttribute("data-to");
    const id = actEl.getAttribute("data-id");
    const type = actEl.getAttribute("data-type");

    if(act === "nav-month"){
      const d = Edu.state.month;
      const now = new Date();
      Edu.state.month = (dir === "0")
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : new Date(d.getFullYear(), d.getMonth()+parseInt(dir), 1);
      Edu.save();
      setView("attendance");
      return;
    }
    if(act === "select-subject"){
      Edu.state.subject = sub;
      Edu.save();
      setView("attendance");
      return;
    }
    if(act === "select-date"){
      Edu.state.selected = date;
      Edu.save();
      setView("attendance");
      return;
    }
    if(act === "mark"){
      Edu.setStatus(sub, date, status);
      Edu.save();
      toast("Marked " + status + " · " + sub);
      setView("attendance");
      return;
    }
    if(act === "assign-filter"){
      Edu.state.assignFilter = val;
      Edu.save();
      setView("assignments");
      return;
    }
    if(act === "goto-filter"){
      e.preventDefault();
      Edu.state.assignFilter = val;
      Edu.save();
      if(location.hash !== "#/assignments") location.hash = "#/assignments";
      setView("assignments");
      return;
    }
    if(act === "guided-go"){
      Edu.demoScenario = Edu.demoScenario || {};
      Edu.demoScenario[val] = true;
      Edu.save();
      if(to) location.hash = "#" + to;
      else setView("dashboard");
      return;
    }
    if(act === "guided-teacher" || act === "guided-student"){
      const asTeacher = act === "guided-teacher";
      const credentials = asTeacher
        ? { usn: "SBX-FAC01", dob: "1988-03-08", role: "teacher" }
        : { usn: "SBX-STU01", dob: "2004-09-15", role: "student" };
      Edu.demoScenario = Edu.demoScenario || {};
      Edu.demoScenario[asTeacher ? "teacher" : "notify"] = true;
      EduAPI.demoLogin(credentials.usn, credentials.dob).then(function(res){
        if(!res.ok){ toast(res.error || "Could not switch demo account"); return; }
        Edu.session = { usn: res.user.usn, name: res.user.name, dob: credentials.dob, role: credentials.role, serverRole: res.user.role, verified: true, at: new Date().toISOString() };
        Edu.serverSubmissions = [];
        Edu.save();
        toast("Now signed in as " + res.user.name + " (" + res.user.role + ")");
        location.hash = "#/assignments";
        hydrateFromServer().then(function(){ setView("assignments"); });
      });
      return;
    }
    if(act === "guided-reset"){
      const finish = function(){
        Edu.demoScenario = null;
        Edu.state.planner = {};
        if(window.EduAPI && EduAPI.logout) EduAPI.logout();
        try { localStorage.removeItem("edupulse-state-v1"); } catch (err) { /* ignore */ }
        Edu.session = null;
        toast("Demo reset · starting a clean run");
        setTimeout(function(){ location.reload(); }, 400);
      };
      if(window.EduAPI && EduAPI.isAuthed()){
        EduAPI.resetSandbox().then(function(result){
          if(result.ok && result.body.sandboxAccounts.includes(Edu.session?.usn)) bookingDraft(null);
          finish();
        });
      } else { finish(); }
      return;
    }
    if(act === "print"){
      e.preventDefault();
      const target = actEl.getAttribute("data-print");
      if(target) document.body.classList.add("printing-" + target);
      window.print();
      if(target) document.body.classList.remove("printing-" + target);
      return;
    }
    if(act === "exam-ics"){
      const plan = Edu.seating.find(function(x){ return x.id === id; });
      if(plan) downloadExamIcs(plan);
      return;
    }
    if(act === "exam-offline"){
      const plan = Edu.seating.find(function(x){ return x.id === id; });
      if(plan){
        Edu.offlineExam = { plan: plan, savedAt: new Date().toISOString() };
        Edu.state.seating = Object.assign({}, Edu.state.seating, { examId: plan.id });
        Edu.save();
        toast("Exam card saved · reopen it any time, even offline");
        setView("seating");
      }
      return;
    }
    if(act === "exam-export"){
      const plan = Edu.seating.find(function(x){ return x.id === id; });
      if(plan){
        downloadText(standaloneExamCard(plan, (Edu.session && Edu.session.usn) || "1NH23CS294"), "edupulse-exam-card-" + plan.id + ".html");
        toast("Exam card downloaded · opens without a connection");
      }
      return;
    }
    if(act === "exam-offline-open"){
      Edu.state.seating = Object.assign({}, Edu.state.seating, { examId: id });
      setView("seating");
      toast("Offline copy reopened");
      return;
    }
    if(act === "exam-offline-remove"){
      Edu.offlineExam = null;
      Edu.save();
      toast("Offline copy removed");
      setView("seating");
      return;
    }
    if(act === "copy-exam"){
      const plan = Edu.seating.find(function(x){ return x.id === id; });
      const usn = (Edu.session && Edu.session.usn) || "1NH23CS294";
      if(plan){
        const seat = seatFor(usn, plan);
        copyText(plan.exam + " · " + plan.subject + " · " + plan.date + " · reporting " + (plan.reporting || "TBA") + " · Room " + seat.room + " Block " + seat.block + " · Row " + seat.row + " Seat " + seat.seat, "Exam details copied");
      }
      return;
    }

    if(act === "report-correction"){
      e.preventDefault();
      Edu.state.correctionSubject = actEl.getAttribute("data-sub") || Edu.state.subject;
      Edu.state.correctionRecord = actEl.getAttribute("data-record") || "";
      if(location.hash !== "#/help") location.hash = "#/help";
      setView("help");
      // deep link with the relevant record preselected
      const box = document.querySelector('#view select[name="subject"]');
      if(box){ box.focus(); }
      toast("Report a correction · " + (Edu.state.correctionSubject || "") + (Edu.state.correctionRecord ? " · " + Edu.state.correctionRecord : ""));
      return;
    }
    if(act === "internal-edit"){
      if(!isTeacher()){ toast("Teacher role required"); return; }
      Edu.state.editInternal = { sub: actEl.getAttribute("data-sub"), id: actEl.getAttribute("data-id") };
      openModal("internal-edit");
      return;
    }
    if(act === "open-file"){
      // Authorized download through the protected API; never a public blob URL.
      e.preventDefault();
      openProtectedFile(actEl.getAttribute("data-url"));
      return;
    }
    if(act === "teacher-review"){
      teacherReview(id, actEl.getAttribute("data-review"), actEl);
      return;
    }
    if(act === "review-submission"){
      reviewServerSubmission(id, actEl.getAttribute("data-review"), actEl);
      return;
    }
    if(act === "assign-status"){
      const a = Edu.assignments.find(function(x){ return x.id === id; });
      if(a){ a.status = status; Edu.save(); toast("Assignment updated"); }
      setView("assignments");
      return;
    }
    if(act === "retry-submit"){
      // same Idempotency-Key as the first attempt: a reconnect cannot duplicate
      const a = Edu.assignments.find(function(x){ return x.id === id; });
      if(!a) return;
      const file = pendingUploadFiles[id];
      if(file){ submitPdf(a, file); return; }
      toast("Draft kept · choose the same PDF again to retry");
      Edu.state.uploadAssignmentId = id;
      let input = document.getElementById("pdfInput");
      if(!input){
        input = document.createElement("input");
        input.type = "file";
        input.accept = "application/pdf,.pdf";
        input.id = "pdfInput";
        input.style.display = "none";
        document.body.appendChild(input);
        input.addEventListener("change", handlePdfSelected);
      }
      input.value = "";
      input.click();
      return;
    }
    if(act === "submit-pdf" || act === "upload-pdf"){
      Edu.state.uploadAssignmentId = id;
      let input = document.getElementById("pdfInput");
      if(!input){
        input = document.createElement("input");
        input.type = "file";
        input.accept = "application/pdf,.pdf";
        input.id = "pdfInput";
        input.style.display = "none";
        document.body.appendChild(input);
        input.addEventListener("change", handlePdfSelected);
      }
      input.value = "";
      input.click();
      return;
    }
    if(act === "task"){
      const parts = id.split("-");
      const p = Edu.projects.find(function(x){ return x.id === parts[0]; });
      const t = p ? p.tasks.find(function(x){ return x.id === parts[1]; }) : null;
      if(t){ t.done = !t.done; }
      if(p){
        const prog = p.tasks && p.tasks.length ? Math.round((p.tasks.filter(function(x){ return x.done; }).length/p.tasks.length)*100) : p.progress;
        p.progress = prog;
      }
      Edu.save();
      setView("projects");
      return;
    }
    if(act === "open-modal"){
      openModal(type);
      return;
    }
    if(act === "close-modal"){
      // Ignore clicks that happened inside the modal content: without this the
      // capture-phase handler closes the modal before a form submit button fires.
      if(actEl.classList.contains("modal-overlay") && e.target !== actEl) return;
      closeModal();
      return;
    }
    if(act === "reload-student-service"){
      if(Object.hasOwn(studentServices, val)) loadStudentService(val);
      return;
    }
    if(act === "retry-booking"){
      if(serverStudent()) sendBooking(null, actEl);
      return;
    }
    if(act === "fees-filter"){
      Edu.state.feesFilter = val;
      Edu.save();
      setView("fees");
      return;
    }
    if(act === "pay-fee"){
      if(serverStudent() && serviceState("fees").busy.has(id)) return;
      Edu.state.payFeeId = id;
      openModal("pay-fee");
      return;
    }
    if(act === "confirm-pay"){
      if(serverStudent()){
        const method = document.getElementById("pay-method")?.value;
        const fee = feeRecords()?.find(function(x){ return x.id === id && x.status !== "paid"; });
        if(!fee || !method) return;
        writeStudentService("fees", id, actEl, function(){ return EduAPI.payDemoFee(id, method); },
          function(result, state){
            if(result.fee?.id !== id || !result.fee.receipt) throw new Error("Missing receipt");
            state.records = state.records.map(function(x){ return x.id === id ? result.fee : x; });
            if(document.getElementById("pay-method") && Edu.state.payFeeId === id) closeModal();
            toast("Demo receipt saved · " + result.fee.receipt);
          });
        return;
      }
      if(Edu.session?.verified) return;
      const fee = Edu.fees.find(function(x){ return x.id === id; });
      if(fee && fee.status !== "paid"){
        fee.status = "paid";
        fee.paidOn = Edu.todayKey();
        fee.receipt = "RCPT-" + Math.floor(10000 + Math.random()*90000);
        Edu.save();
        closeModal();
        toast("Payment successful · " + fee.receipt);
        setView("fees");
      } else {
        closeModal();
      }
      return;
    }
    if(act === "concern-filter"){
      Edu.state.concernFilter = val;
      Edu.save();
      setView("help");
      return;
    }
    if(act === "cert-filter"){
      Edu.state.certFilter = val;
      Edu.save();
      setView("medical");
      return;
    }
    if(act === "notes-subject"){
      Edu.state.notesSubject = sub;
      Edu.save();
      setView("notes");
      return;
    }
    if(act === "papers-subject"){
      Edu.state.papersSubject = sub;
      Edu.save();
      setView("papers");
      return;
    }
    if(act === "market-filter"){
      Edu.state.marketFilter = val;
      Edu.save();
      setView("market");
      return;
    }
    if(act === "chat-suggest"){
      askChat(actEl.getAttribute("data-q"));
      return;
    }
    if(act === "join-dev"){
      const dev = Edu.developers.find(function(x){ return x.id === id; });
      if(dev && !dev.joined){
        dev.joined = true;
        Edu.save();
        notify("Team request sent", "You asked to join " + dev.project, "network");
        toast("Request sent to " + dev.name);
        setView("network");
      }
      return;
    }
    if(act === "mark-sold"){
      const book = Edu.books.find(function(x){ return x.id === id; });
      if(book){ book.status = "sold"; Edu.save(); toast("Marked as sold"); setView("market"); }
      return;
    }
    if(act === "download-resource"){
      const res = Edu.resources.find(function(x){ return x.id === id; });
      if(res){ res.downloads++; Edu.save(); toast(res.title + " · demo download"); setView("resources"); }
      return;
    }
    if(act === "download-doc"){
      const doc = Edu.documents.find(function(x){ return x.id === id; });
      toast(doc ? doc.name + " · demo download" : "Document not found");
      return;
    }
    if(act === "cancel-appt"){
      if(serverStudent()){
        writeStudentService("appointments", id, actEl, function(){ return EduAPI.cancelAppointment(id); },
          function(result, state){
            if(result.appointment?.id !== id) throw new Error("Missing booking");
            state.records = state.records.map(function(x){ return x.id === id ? result.appointment : x; });
            toast("Booking cancelled");
          });
        return;
      }
      if(Edu.session?.verified) return;
      const apt = Edu.appointments.find(function(x){ return x.id === id; });
      if(apt){ apt.status = "cancelled"; Edu.save(); toast("Booking cancelled"); setView("appointments"); }
      return;
    }
    if(act === "claim-lf"){
      const item = Edu.lostfound.find(function(x){ return x.id === id; });
      if(item){ item.status = "claimed"; Edu.save(); toast("Marked as returned · contact " + item.contact); setView("lostfound"); }
      return;
    }
    if(act === "run-sync"){
      runSync();
      return;
    }
    if(act === "retry-sync"){
      if(Edu.syncInbox.some(function(x){ return !x.processed; })){ runSync(); }
      else { toast("No pending items to retry · check the sync sources"); }
      return;
    }
    if(act === "syllabus-toggle"){
      const entry = Edu.syllabus.find(function(x){ return x.subject === sub; });
      const unit = entry && entry.units[parseInt(actEl.getAttribute("data-unit"), 10)];
      if(unit){ unit.done = !unit.done; Edu.save(); setView("syllabus"); }
      return;
    }
    if(act === "sos"){
      openSos();
      return;
    }
    if(act === "sos-report"){
      closeModal();
      const sosForm = document.getElementById("form-emergency");
      if(sosForm){
        sosForm.scrollIntoView({ behavior: "smooth", block: "center" });
        sosForm.querySelector("select").focus();
      }
      return;
    }
    if(act === "open-note"){
      const note = Edu.notes.find(function(n){ return n.id === id; });
      toast(note ? note.title + " · demo file preview" : "Note not found");
      return;
    }
    if(act === "open-notifications"){
      openNotifications();
      return;
    }
    if(act === "open-profile"){
      openProfile();
      return;
    }
    if(act === "logout"){
      logout();
      return;
    }
    if(act === "open-notif"){
      const n = Edu.notifications.find(function(x){ return x.id === id; });
      if(n){ n.read = true; Edu.save(); updateBell(); }
      closeModal();
      if(to){ location.hash = "#" + to; }
      return;
    }
    if(act === "mute-notif"){
      const cat = actEl.getAttribute("data-val");
      Edu.notifPrefs = Edu.notifPrefs || { muted: [], digest: "instant" };
      const i = Edu.notifPrefs.muted.indexOf(cat);
      if(i === -1) Edu.notifPrefs.muted.push(cat); else Edu.notifPrefs.muted.splice(i, 1);
      Edu.save();
      openNotifications();
      return;
    }
    if(act === "read-all-notifs"){
      const unread = Edu.notifications.filter(function(n){ return !n.read; }).length;
      Edu.notifications.forEach(function(n){ n.read = true; });
      Edu.save();
      updateBell();
      openNotifications();
      toast(unread ? "Marked " + unread + " notification" + (unread === 1 ? "" : "s") + " as read" : "No unread notifications");
      return;
    }
    if(act === "enable-notifs"){
      if(window.Notification){
        Notification.requestPermission().then(function(){
          openNotifications();
        });
      }
      return;
    }
    if(act === "cert-approve"){
      if(!isTeacher()){ toast("Teacher role required"); return; }
      const cert = Edu.medicalCerts.find(function(x){ return x.id === id; });
      if(cert && cert.status !== "approved"){
        cert.status = "approved";
        cert.reviewedBy = "Class Teacher (demo)";
        cert.note = "Approved. Attendance updated to Medical Leave for the selected dates.";
        Edu.applyMedicalLeave(cert);
        Edu.save();
        toast("Certificate approved — attendance updated");
        setView("medical");
      }
      return;
    }
    if(act === "cert-reject"){
      if(!isTeacher()){ toast("Teacher role required"); return; }
      const cert = Edu.medicalCerts.find(function(x){ return x.id === id; });
      if(cert){
        cert.status = "rejected";
        cert.reviewedBy = "Class Teacher (demo)";
        cert.note = "Rejected. Please upload a clearer/valid certificate or contact your teacher.";
        Edu.save();
        toast("Certificate rejected");
        setView("medical");
      }
      return;
    }
    if(act === "nav"){
      closeSearch();
      closeSidebar();
      location.hash = "#" + to;
      return;
    }
  }, true);

  document.addEventListener("submit", function(e){
    e.preventDefault();
    const form = e.target;
    const type = form.getAttribute("data-type");
    if(type === "assignment"){
      const title = form.querySelector('[name="title"]').value.trim();
      const subject = form.querySelector('[name="subject"]').value;
      const due = form.querySelector('[name="due"]').value;
      const points = parseInt(form.querySelector('[name="points"]').value) || 10;
      if(!title || !due){ toast("Please fill in all fields"); return; }
      Edu.assignments.unshift({ id:"a"+Date.now(), title:title, subject:subject, due:due, status:"pending", points:points });
      Edu.save();
      closeModal();
      toast("Assignment created");
      setView("assignments");
      return;
    }
    if(type === "marks"){
      const subject = form.querySelector('[name="subject"]').value;
      const name = form.querySelector('[name="name"]').value.trim();
      const score = parseFloat(form.querySelector('[name="score"]').value) || 0;
      const max = parseFloat(form.querySelector('[name="max"]').value) || 100;
      if(!name){ toast("Enter an exam name"); return; }
      const m = Edu.marks[subject];
      m.exams.push({ name:name, score:score, max:max });
      const ts = m.exams.reduce(function(s,e){ return s+e.score; },0);
      const tm = m.exams.reduce(function(s,e){ return s+e.max; },0);
      m.score = tm>0 ? Math.round((ts/tm)*100) : 0;
      m.max = Math.max.apply(null, m.exams.map(function(e){ return e.max; }));
      Edu.save();
      closeModal();
      toast("Marks updated");
      setView("marks");
      return;
    }
    if(type === "task"){
      const title = form.querySelector('[name="title"]').value.trim();
      const projectId = form.querySelector('[name="project"]').value;
      if(!title) return;
      const p = Edu.projects.find(function(x){ return x.id===projectId; });
      if(p){ p.tasks.push({ id:"t"+Date.now(), title:title, done:false }); }
      Edu.save();
      closeModal();
      toast("Task added");
      setView("projects");
      return;
    }
    if(type === "internal-edit"){
      if(!isTeacher()){ toast("Teacher role required"); return; }
      const edit = Edu.state.editInternal || {};
      const comp = ((Edu.internals[edit.sub] || []).find(function(c){ return c.id === edit.id; })) || null;
      if(!comp){ toast("Component not found"); return; }
      const score = form.querySelector('[name="score"]').value;
      const status = form.querySelector('[name="status"]').value;
      const note = form.querySelector('[name="note"]').value.trim();
      const before = { score: comp.score, status: comp.status };
      const totalBefore = Edu.internalTotal(Edu.internals[edit.sub]).percentage;
      comp.score = score === "" ? null : Number(score);
      comp.status = status;
      comp.history = comp.history || [];
      comp.history.push({ at: Edu.todayKey(), note: "Corrected " + (before.status === "pending" ? "pending" : (before.score + "/" + comp.max)) + " → " + (status === "pending" ? "pending" : (comp.score + "/" + comp.max)) + " · " + note, by: "Teacher (" + ((Edu.session && Edu.session.name) || "verified") + ")" });
      const totalAfter = Edu.internalTotal(Edu.internals[edit.sub]).percentage;
      const caseRef = "IM-" + Date.now().toString(36).toUpperCase();
      Edu.internalAudit.unshift({ at: new Date().toISOString(), ref: caseRef, subject: edit.sub, component: comp.name, before: before, after: { score: comp.score, status: status }, note: note, actor: (Edu.session && Edu.session.usn) || "teacher", totalBefore: totalBefore, totalAfter: totalAfter });
      Edu.save();
      closeModal();
      toast("Correction saved · case " + caseRef + " · total " + totalAfter.toFixed(2) + "% (was " + totalBefore.toFixed(2) + "%)");
      setView("internals");
      return;
    }
    if(type === "concern"){
      const category = form.querySelector('[name="category"]').value;
      const subject = form.querySelector('[name="subject"]').value;
      const record = (form.querySelector('[name="record"]') || {}).value || "";
      const message = form.querySelector('[name="message"]').value.trim();
      const fileInput = form.querySelector('[name="evidence"]');
      const evidence = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0].name : null;
      if(!message){ toast("Please describe your problem"); return; }
      const num = Math.floor(1000 + Math.random() * 9000);
      const ref = "EP-C" + (Edu.concerns.length + 1) + "-" + num;
      const owner = Edu.TEACHERS[subject] ? Edu.TEACHERS[subject].name : "Student Office";
      Edu.concerns.unshift({
        id:"c"+Date.now(), ref:ref,
        category:category, subject:subject, record:record.trim(), message:message, status:"open",
        created:Edu.todayKey(), response:"", owner:owner, evidence:evidence,
        history:[ { at: Edu.todayKey(), status:"open", note:"Request received", by:"Student" } ]
      });
      Edu.save();
      Edu.state.correctionSubject = null;
      Edu.state.correctionRecord = null;
      toast("Correction request submitted · reference " + ref);
      setView("help");
      return;
    }
    if(type === "profile"){
      const email = form.querySelector('[name="email"]').value.trim();
      const phone = form.querySelector('[name="phone"]').value.trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ toast("Enter a valid email address"); return; }
      if(phone.replace(/[^0-9]/g, "").length < 8){ toast("Enter a valid phone number"); return; }
      Edu.user.email = email;
      Edu.user.phone = phone;
      Edu.save();
      toast("Account details updated");
      openProfile();
      return;
    }
    if(type === "appointment"){
      const fac = form.querySelector('[name="faculty"]').value.split("|");
      const requester = form.querySelector('[name="requester"]').value;
      const purpose = form.querySelector('[name="purpose"]').value;
      const mode = form.querySelector('[name="mode"]').value;
      const date = form.querySelector('[name="date"]').value;
      const slot = form.querySelector('[name="slot"]').value;
      if(!date || date < Edu.todayKey()){ toast("Choose a valid upcoming date"); return; }
      if(serverStudent()){
        sendBooking({ subject:fac[1], date:date, slot:slot, purpose:purpose, mode:mode }, form.querySelector('[type="submit"]'));
        return;
      }
      if(Edu.session?.verified) return;
      Edu.appointments.unshift({ id:"apt"+Date.now(), faculty:fac[0], subject:fac[1], date:date, slot:slot, purpose:purpose, mode:mode, requester:requester, status:"pending" });
      Edu.save();
      notify("Appointment requested", fac[0] + " · " + purpose + " · " + Edu.fmtDate(Edu.dateFromKey(date)), "appointments");
      toast("Booking requested · " + fac[0]);
      setView("appointments");
      return;
    }
    if(type === "lostfound"){
      const ltype = form.querySelector('[name="ltype"]').value;
      const item = form.querySelector('[name="item"]').value.trim();
      const place = form.querySelector('[name="place"]').value.trim();
      const contact = form.querySelector('[name="contact"]').value.trim();
      const desc = form.querySelector('[name="desc"]').value.trim();
      if(!item || !place || !contact || !desc){ toast("Please fill in all fields"); return; }
      Edu.lostfound.unshift({ id:"lf"+Date.now(), type:ltype, item:item, desc:desc, place:place, date:Edu.todayKey(), contact:contact, status:"open" });
      Edu.save();
      toast(ltype + " item posted");
      setView("lostfound");
      return;
    }
    if(type === "seating"){
      const examId = form.querySelector('[name="exam"]').value;
      const usn = form.querySelector('[name="usn"]').value.trim().toUpperCase();
      if(!/^[A-Z0-9]{6,14}$/.test(usn)){ toast("Enter a valid USN"); return; }
      const plan = Edu.seating.find(function(x){ return x.id === examId; });
      if(!plan){ toast("Seating plan not found"); return; }
      Edu.state.seating = { examId: examId, usn: usn, result: seatFor(usn, plan) };
      setView("seating");
      return;
    }
    if(type === "emergency"){
      const etype = form.querySelector('[name="etype"]').value;
      const place = form.querySelector('[name="place"]').value.trim();
      const desc = form.querySelector('[name="desc"]').value.trim();
      if(!place || !desc){ toast("Please fill in the location and description"); return; }
      Edu.emergencyReports.unshift({ id:"er"+Date.now(), etype:etype, place:place, desc:desc, date:Edu.todayKey(), status:"reported" });
      Edu.save();
      notify("Emergency reported", etype + " · " + place, "emergency");
      toast("Reported · campus security notified (demo)");
      setView("emergency");
      return;
    }
    if(type === "chat"){
      const input = form.querySelector('[name="message"]');
      const q = input.value.trim();
      if(!q) return;
      askChat(q);
      return;
    }
    if(type === "resource"){
      const title = form.querySelector('[name="title"]').value.trim();
      const subject = form.querySelector('[name="subject"]').value;
      const rtype = form.querySelector('[name="rtype"]').value;
      const fileInput = form.querySelector('[name="file"]');
      if(!title || !fileInput.files.length){ toast("Please fill in all fields"); return; }
      Edu.resources.unshift({ id:"rs"+Date.now(), title:title, subject:subject, type:rtype, uploader:Edu.user.name.split(" ")[0] + " S.", downloads:0, rating:5.0, date:Edu.todayKey() });
      Edu.save();
      notify("Resource shared", title + " is now available to your classmates", "resources");
      toast("Resource shared");
      setView("resources");
      return;
    }
    if(type === "devpost"){
      const project = form.querySelector('[name="project"]').value.trim();
      const looking = form.querySelector('[name="looking"]').value.trim();
      const skills = form.querySelector('[name="skills"]').value.split(",").map(function(s){ return s.trim(); }).filter(Boolean);
      const contact = form.querySelector('[name="contact"]').value.trim();
      if(!project || !looking || !contact){ toast("Please fill in all fields"); return; }
      Edu.developers.unshift({ id:"dv"+Date.now(), name:Edu.user.name, year:"3rd Year CSE", skills:skills.length ? skills : ["JavaScript"], looking:looking, project:project, contact:contact, joined:false });
      Edu.save();
      toast("Team opening posted");
      setView("network");
      return;
    }
    if(type === "book"){
      const title = form.querySelector('[name="title"]').value.trim();
      const author = form.querySelector('[name="author"]').value.trim();
      const price = parseInt(form.querySelector('[name="price"]').value, 10) || 0;
      const condition = form.querySelector('[name="condition"]').value;
      const contact = form.querySelector('[name="contact"]').value.trim();
      if(!title || !author || !price || !contact){ toast("Please fill in all fields"); return; }
      Edu.books.unshift({ id:"bk"+Date.now(), title:title, author:author, price:price, condition:condition, seller:Edu.user.name, contact:contact, status:"available" });
      Edu.save();
      toast("Book listed for sale");
      setView("market");
      return;
    }
    if(type === "grievance"){
      const text = form.querySelector('[name="text"]').value.trim();
      const chosen = form.querySelector('[name="category"]').value;
      if(!text){ toast("Please describe the issue"); return; }
      const analysis = analyseGrievance(text, chosen);
      Edu.grievances.unshift({ id:"gr"+Date.now(), category:analysis.category, text:text, severity:analysis.severity, status:"open", date:Edu.todayKey() });
      Edu.save();
      if(window.EduAPI && EduAPI.isConfigured){
        EduAPI.submitGrievance({ text:text, category:analysis.category, severity:analysis.severity });
      }
      toast("Submitted anonymously · analyser: " + analysis.category + " · urgency " + analysis.severity);
      setView("grievance");
      return;
    }
    if(type === "docrequest"){
      const dtype = form.querySelector('[name="dtype"]').value;
      const reason = form.querySelector('[name="reason"]').value.trim();
      if(!reason){ toast("Please enter a reason"); return; }
      Edu.documents.unshift({ id:"dc"+Date.now(), name:dtype + " - " + reason, type:dtype, status:"requested", issued:Edu.todayKey(), size:"—" });
      Edu.save();
      notify("Document requested", dtype + " · " + reason, "documents");
      toast("Request submitted to the office");
      setView("documents");
      return;
    }
    if(type === "activity"){
      const name = form.querySelector('[name="name"]').value.trim();
      const points = parseInt(form.querySelector('[name="points"]').value, 10) || 0;
      const from = form.querySelector('[name="from"]').value;
      const to = form.querySelector('[name="to"]').value;
      const desc = form.querySelector('[name="desc"]').value.trim();
      if(!name || !from || !to || !desc){ toast("Please fill in all fields"); return; }
      if(from > to){ toast("From date must be before To date"); return; }
      if(points < 1 || points > 100){ toast("Points must be between 1 and 100"); return; }
      const filesInput = form.querySelector('[name="files"]');
      const folderInput = form.querySelector('[name="folder"]');
      const files = [].concat(
        filesInput && filesInput.files ? Array.from(filesInput.files).map(function(f){ return f.name; }) : [],
        folderInput && folderInput.files ? Array.from(folderInput.files).map(function(f){ return f.name; }) : []
      );
      Edu.activityPoints.unshift({ id:"ap"+Date.now(), name:name, from:from, to:to, desc:desc, points:points, files:files, status:"pending" });
      Edu.save();
      notify("Activity submitted", name + " · " + points + " points awaiting approval", "activity");
      toast("Activity submitted for review");
      setView("activity");
      return;
    }
    if(type === "medical"){
      const subject = form.querySelector('[name="subject"]').value;
      const reason = form.querySelector('[name="reason"]').value.trim();
      const from = form.querySelector('[name="from"]').value;
      const to = form.querySelector('[name="to"]').value;
      const fileInput = form.querySelector('[name="file"]');
      if(!reason || !from || !to){ toast("Please fill in all fields"); return; }
      if(from > to){ toast("From date must be before To date"); return; }
      if(to > Edu.todayKey()){ toast("Dates cannot be in the future"); return; }
      const fileName = fileInput && fileInput.files && fileInput.files.length ? fileInput.files[0].name : "certificate.pdf";
      Edu.medicalCerts.unshift({ id:"m"+Date.now(), subject:subject, from:from, to:to, reason:reason, fileName:fileName, status:"pending", reviewedBy:"", note:"", submittedOn:Edu.todayKey() });
      Edu.save();
      toast("Certificate submitted for teacher approval");
      setView("medical");
      return;
    }
  });

  /* ---------------- init ---------------- */
  const NAV_GROUPS = [];
  NAV_ITEMS.forEach(function(n){ if(NAV_GROUPS.indexOf(n.group) === -1) NAV_GROUPS.push(n.group); });
  const NAV_SECTIONS = NAV_GROUPS.map(function(g){
    return { label: g, items: NAV_ITEMS.filter(function(n){ return n.group === g; }) };
  });
  /* Community and administrative tools live under a secondary (collapsible)
   * navigation so the academic essentials stay first. */
  const SECONDARY_NAV = ["Campus & Community", "Student Services"];
  document.getElementById("sideNav").innerHTML = NAV_SECTIONS.map(function(sec){
    const items = sec.items.map(function(n){
      return `<button class="nav-item" data-act="nav" data-to="${n.path}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${n.icon}"/></svg><span class="nav-label">${n.label}</span></button>`;
    }).join("");
    if(SECONDARY_NAV.indexOf(sec.label) !== -1){
      const open = sec.items.some(function(n){ return (location.hash || "").indexOf("#" + n.path) === 0; });
      return `<details class="nav-group"${open ? " open" : ""}><summary class="nav-section">${sec.label}</summary>${items}</details>`;
    }
    return `<div class="nav-section">${sec.label}</div>` + items;
  }).join("");

  const sideUser = document.querySelector(".side-user");
  sideUser.style.cursor = "pointer";
  sideUser.setAttribute("title", "View profile");
  sideUser.addEventListener("click", openProfile);
  document.querySelector(".top-avatar").addEventListener("click", openProfile);
  document.querySelector(".top-avatar").style.cursor = "pointer";

  const logoutItem = document.createElement("button");
  logoutItem.className = "nav-item logout-item";
  logoutItem.innerHTML = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span class="nav-label">Log out</span>`;
  logoutItem.addEventListener("click", logout);
  sideUser.parentNode.insertBefore(logoutItem, sideUser.nextSibling);

  const searchToggle = document.getElementById("searchToggle");
  const searchBox = document.getElementById("searchBox");
  const searchInput = document.getElementById("globalSearch");
  const searchResults = document.getElementById("searchResults");

  function renderSearchResults(){
    const q = searchInput.value;
    const results = searchAll(q);
    searchResults.innerHTML = results.length
      ? results.map(function(r){
          return `<button class="search-result" data-act="nav" data-to="${esc(r.to)}"><span class="search-type">${esc(r.type)}</span><span class="search-label">${esc(r.label)}</span></button>`;
        }).join("")
      : (q.trim() ? '<div class="search-empty">No matches</div>' : "");
  }

  function closeSearch(){
    searchBox.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
    searchInput.value = "";
    searchResults.innerHTML = "";
  }

  searchToggle.addEventListener("click", function(){
    if(searchBox.hidden){
      searchBox.hidden = false;
      searchToggle.setAttribute("aria-expanded", "true");
      searchInput.focus();
      renderSearchResults();
    } else {
      closeSearch();
    }
  });
  searchInput.addEventListener("input", renderSearchResults);
  searchInput.addEventListener("keydown", function(e){ if(e.key === "Escape"){ closeSearch(); searchToggle.focus(); } });
  document.addEventListener("keydown", function(e){
    if(e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
      e.preventDefault();
      if(searchBox.hidden) searchToggle.click();
      else searchInput.focus();
    }
  });

  document.getElementById("menuBtn").addEventListener("click", function(){
    const sb = document.getElementById("sidebar");
    const ov = document.getElementById("sidebarOverlay");
    const open = sb.classList.toggle("open");
    ov.classList.toggle("show", open);
  });
  function closeSidebar(){
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("show");
  }

  document.getElementById("sidebarOverlay").addEventListener("click", closeSidebar);
  document.getElementById("bellBtn").addEventListener("click", openNotifications);
  updateBell();

  document.addEventListener("change", function(e){
    const el = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
    if(!el || el.getAttribute("data-act") !== "digest-pref") return;
    Edu.notifPrefs = Edu.notifPrefs || { muted: [], digest: "instant" };
    Edu.notifPrefs.digest = el.value;
    Edu.save();
    toast("Delivery set to " + (el.value === "instant" ? "instant" : el.value + " digest"));
  });

  /* Sliders fire `input`, not `click`: route them through the same actions. */
  document.addEventListener("input", function(e){
    const el = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
    if(!el) return;
    const act = el.getAttribute("data-act");
    if(act === "planner-miss"){
      Edu.state.planner = Edu.state.planner || {};
      const sub = el.getAttribute("data-sub");
      Edu.state.planner[sub] = Number(el.value) || 0;
      const out = el.parentNode.querySelector(".planner-out");
      const upcoming = Number(el.getAttribute("data-val")) || 0;
      const s = Edu.subjectStats(sub);
      const heldAfter = s.held + upcoming;
      const rateAfter = heldAfter > 0 ? Math.round(100 * (s.attended + Math.max(0, upcoming - Edu.state.planner[sub])) / heldAfter) : 100;
      if(out) out.innerHTML = Edu.state.planner[sub] + " more absence(s) → <b>" + rateAfter + "%</b>";
    }
  });

  window.addEventListener("hashchange", route);
  document.getElementById("topbarDate").textContent = Edu.fmtFull(new Date());
  route();
  if(Edu.session && Edu.session.verified){
    hydrateFromServer().then(function(){
      if((location.hash || "").indexOf("#/assignments") === 0) setView("assignments");
    });
  }
  apiFirstLoad();
})();
