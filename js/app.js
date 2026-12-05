/* ============ EduPulse · App Logic ============ */
(function(){
  const TITLES = {
    dashboard: { title: "Dashboard", sub: "Welcome back — here’s your academic pulse." },
    attendance: { title: "Attendance", sub: "Track and manage your class attendance." },
    marks: { title: "Marks", sub: "Exams, scores and academic performance." },
    assignments: { title: "Assignments", sub: "Homework, projects and deadlines." },
    projects: { title: "Projects", sub: "Collaborate and track your work." },
    fees: { title: "Fees", sub: "View and pay your college fees securely." },
    help: { title: "Help Centre", sub: "Raise concerns and get support from your teachers." },
    medical: { title: "Medical Certificates", sub: "Upload medical certificates for teacher approval." }
  };

  const NAV_ITEMS = [
    { path: "/", label: "Dashboard", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
    { path: "/attendance", label: "Attendance", icon: "M3 4h18v16H3zM16 2v4M8 2v4M3 10h18" },
    { path: "/marks", label: "Marks", icon: "M12 2l8.5 4.5L12 11 3.5 6.5 12 2zM5 12v6c0 2.5 2.5 4 7 4s7-1.5 7-4v-6" },
    { path: "/assignments", label: "Assignments", icon: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M8 2v4M16 2v4" },
    { path: "/projects", label: "Projects", icon: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-1c1.08-1.62 0-5 0-5" },
    { path: "/fees", label: "Fees", icon: "M3 7h18M3 11h18M5 7l2 10h10l2-10M9 15h6" },
    { path: "/medical", label: "Medical Certificates", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15h6M12 12v6" },
    { path: "/help", label: "Help Centre", icon: "M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10zm0-6v-1a3 3 0 0 0 2-5 2 2 0 1 0-4 0M12 17h.01" }
  ];

  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }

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
    if(type === "assignment"){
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
      const fee = Edu.fees.find(function(x){ return x.id === Edu.state.payFeeId; });
      if(!fee) return;
      html = `<div class="modal-title">Pay Fee</div><div class="modal-sub">Secure checkout (demo)</div>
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
        <div class="modal-foot"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-act="confirm-pay" data-id="${fee.id}">Pay ₹${Number(fee.amount||0).toLocaleString("en-IN")}</button></div>`;
    }
    const root = document.getElementById("modalRoot");
    root.innerHTML = `<div class="modal-overlay" data-act="close-modal"><div class="modal"><div class="modal-inner">${html}</div></div></div>`;
    const modalEl = root.querySelector(".modal");
    modalEl.addEventListener("click", function(ev){ ev.stopPropagation(); });
    const form = root.querySelector("form");
    if(form) form.addEventListener("submit", function(ev){ ev.preventDefault(); });
  }
  function closeModal(){ document.getElementById("modalRoot").innerHTML = ""; }

  /* ---------------- assignment PDF upload ---------------- */
  function handlePdfSelected(e){
    const file = e.target.files && e.target.files[0];
    const id = Edu.state.uploadAssignmentId;
    if(!file || !id) return;
    if(!/\.pdf$/i.test(file.name) && file.type !== "application/pdf"){ toast("Please choose a PDF file"); return; }
    const a = Edu.assignments.find(function(x){ return x.id === id; });
    if(!a) return;
    a.submission = { file: file.name, date: Edu.todayKey() };
    if(a.status === "pending") a.status = "submitted";
    Edu.save();
    const teacher = Edu.TEACHERS[a.subject] ? Edu.TEACHERS[a.subject].name : "your teacher";
    toast("PDF submitted · " + teacher + " notified");
    setView("assignments");
  }

  /* ---------------- stat card ---------------- */
  function statCard(s){
    const icons = {
      cal: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
      award: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 1.5L22 11"/></svg>`,
      clip: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>`,
      rocket: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-1c1.08-1.62 0-5 0-5"/></svg>`
    };
    return `<div class="card stat-card" style="--d:${s.delay}">
      <div class="stat-icon ${s.tint}">${icons[s.icon]}</div>
      <div class="stat-meta"><div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div><div class="stat-sub">${s.sub}</div></div>
    </div>`;
  }

  function badge(status){
    const map = {
      pending: ["amber", "Pending"],
      submitted: ["green", "Submitted"],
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
  function renderDashboard(){
    const att = Edu.overallAttendance();
    const mk = Edu.overallMarks();
    const pending = Edu.assignments.filter(function(a){ return a.status === "pending"; });
    const overdue = pending.filter(function(a){ return a.due < Edu.todayKey(); });
    const actProjs = Edu.projects.filter(function(p){ return p.status === "active"; });
    const avgProg = actProjs.length ? Math.round(actProjs.reduce(function(s,p){ return s+p.progress; },0)/actProjs.length) : 0;

    const stats = [
      { icon:"cal", tint:"si-green", label:"Attendance", value: att.rate+"%", sub: att.present+"/"+att.total+" classes attended", delay:"0s" },
      { icon:"award", tint:"si-violet", label:"Average Marks", value: mk.avg+"%", sub: "Overall · CGPA "+mk.grade.points.toFixed(1), delay:"0.08s" },
      { icon:"clip", tint:"si-amber", label:"Pending Assignments", value: String(pending.length), sub: overdue.length+" overdue", delay:"0.16s" },
      { icon:"rocket", tint:"si-blue", label:"Active Projects", value: actProjs.length ? avgProg+"%" : "—", sub: actProjs.length ? "Average progress" : "No active projects", delay:"0.24s" }
    ];

    const upcoming = Edu.assignments.filter(function(a){ return a.status === "pending"; }).sort(function(a,b){ return a.due.localeCompare(b.due); }).slice(0,5);
    const subjPerf = Edu.SUBJECTS.slice().sort(function(a,b){ return Edu.subjectPercent(b)-Edu.subjectPercent(a); }).slice(0,5);

    const html = `
      <div class="greet">
        <h2>Good ${Edu.timeOfDay()}, ${Edu.user.name.split(" ")[0]}!</h2>
        <p>Your academic pulse for ${Edu.fmtFull(new Date())}.</p>
      </div>
      <div class="stat-grid">${stats.map(statCard).join("")}</div>
      <div class="dash-grid">
        <div class="card">
          <div class="card-head">
            <div><div class="card-title">Attendance Trend</div><div class="card-sub">Daily attendance · last 30 days</div></div>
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
    const markPanel = sel ? `
      <div class="card mark-panel">
        <div class="mark-panel-info">${selInfo}</div>
        <div class="status-btns">
          ${["P","L","A"].map(function(st){
            const labels = { P:"Present", L:"Late", A:"Absent" };
            return `<button class="status-btn ${selStatus===st ? "sel-"+st : ""}" data-act="mark" data-sub="${esc(sub)}" data-date="${sel}" data-status="${st}"><span class="status-dot"></span>${labels[st]}</button>`;
          }).join("")}
        </div>
      </div>` : `
      <div class="card mark-panel">
        <div class="mark-panel-info">${selInfo}</div>
        <div class="muted small">Select a date from the calendar to mark attendance</div>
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
            return `<button class="chip ${s===sub ? "active" : ""}" data-act="select-subject" data-sub="${esc(s)}"><span class="chip-dot" style="background:${col}"></span>${esc(s)}<span class="chip-pct">${p}%</span></button>`;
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
    `;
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
          <div class="subj-score">${m.score}<span class="subj-max">/ ${m.max}</span></div>
          <div class="subj-pct">${s.p}% · ${g.label}</div>
        </div>
        <div class="progress"><i style="width:${s.p}%; background:${color}"></i></div>
        <div class="exam-list">${exams}</div>
      </div>`;
    }).join("");

    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-violet"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 1.5L22 11"/></svg></div><div class="stat-meta"><div class="stat-label">Average Marks</div><div class="stat-value">${mk.avg}%</div><div class="stat-sub">${mk.grade.letter} · ${mk.grade.label}</div></div></div></div>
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
      <div class="card spread">
        <div><div class="card-title">Keep Going!</div><div class="card-sub">Add more exam scores to refine your predictions.</div></div>
        <button class="btn btn-primary" data-act="open-modal" data-type="marks">+ Add Marks</button>
      </div>
    `;
  }

  /* ---------------- assignments ---------------- */
  function renderAssignments(){
    const f = Edu.state.assignFilter || "all";
    const list = Edu.assignments.filter(function(a){ const st = Edu.effectiveStatus(a); return f === "all" ? true : st === f; }).sort(function(a,b){ return a.due.localeCompare(b.due); });
    const filters = [["all","All"],["pending","Pending"],["submitted","Submitted"],["graded","Graded"],["overdue","Overdue"]];
    const rows = list.map(function(a){
      const st = Edu.effectiveStatus(a);
      const teacher = Edu.TEACHERS[a.subject] ? Edu.TEACHERS[a.subject].name : "Subject teacher";
      const submission = a.submission ? `
        <div class="assign-submission">
          <span class="pill violet">PDF · ${esc(a.submission.file)}</span>
          <span class="pill green">Teacher notified · ${esc(teacher)}</span>
          <span class="muted small">Submitted ${Edu.fmtDate(Edu.dateFromKey(a.submission.date))}</span>
        </div>` : "";
      return `<div class="card assign-row">
        <div class="assign-icon ai-amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg></div>
        <div class="assign-main"><div class="assign-title">${esc(a.title)}</div><div class="assign-meta"><span class="subject-tag">${esc(a.subject)}</span><span>·</span><span>Due ${Edu.fmtDate(Edu.dateFromKey(a.due))}</span><span>·</span><span>${a.points} pts</span></div>${submission}</div>
        ${badge(st)}
        <div class="assign-actions">
          ${st !== "graded" ? `<button class="btn btn-ghost btn-sm" data-act="upload-pdf" data-id="${a.id}">${a.submission ? "Re-upload PDF" : "Upload PDF"}</button>` : ""}
          ${a.status === "pending" ? `<button class="btn btn-ghost btn-sm" data-act="assign-status" data-id="${a.id}" data-status="submitted">Mark Submitted</button>` : ""}
          ${st === "submitted" ? `<button class="btn btn-ghost btn-sm" data-act="assign-status" data-id="${a.id}" data-status="pending">Reopen</button>` : ""}
          ${st === "graded" ? `<span class="grade-pill">${a.grade != null ? a.grade : "—"}/${a.points}</span>` : ""}
        </div>
      </div>`;
    }).join("");

    return `
      <div class="filter-row">
        ${filters.map(function(fx){ return `<button class="chip ${f === fx[0] ? "active" : ""}" data-act="assign-filter" data-val="${fx[0]}">${fx[1]}</button>`; }).join("")}
        <div style="flex:1"></div>
        <button class="btn btn-primary" data-act="open-modal" data-type="assignment">+ New Assignment</button>
      </div>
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

  /* ---------------- fees ---------------- */
  function renderFees(){
    const f = Edu.state.feesFilter || "all";
    const today = Edu.todayKey();
    function feeStatus(x){ return x.status === "paid" ? "paid" : (x.due < today ? "overdue" : "pending"); }
    const list = Edu.fees.filter(function(x){ const st = feeStatus(x); return f === "all" ? true : st === f; }).sort(function(a,b){ return a.due.localeCompare(b.due); });
    const totalDue = Edu.fees.filter(function(x){ return x.status !== "paid"; }).reduce(function(s,x){ return s + (x.amount||0); }, 0);
    const totalPaid = Edu.fees.filter(function(x){ return x.status === "paid"; }).reduce(function(s,x){ return s + (x.amount||0); }, 0);
    const pendingCount = Edu.fees.filter(function(x){ return x.status !== "paid"; }).length;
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
          ${x.status !== "paid" ? `<button class="btn btn-primary btn-sm" data-act="pay-fee" data-id="${x.id}">Pay now</button>` : `<span class="pill green">Receipt saved</span>`}
        </div>
      </div>`;
    }).join("");

    return `
      <div class="stat-grid">
        <div class="card stat-card"><div class="stat-icon si-amber"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h18M3 11h18M5 7l2 10h10l2-10"/></svg></div><div class="stat-meta"><div class="stat-label">Total Due</div><div class="stat-value">₹${totalDue.toLocaleString("en-IN")}</div><div class="stat-sub">${pendingCount} item(s) pending</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-green"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><div class="stat-meta"><div class="stat-label">Total Paid</div><div class="stat-value">₹${totalPaid.toLocaleString("en-IN")}</div><div class="stat-sub">Receipts stored locally</div></div></div>
        <div class="card stat-card"><div class="stat-icon si-blue"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div><div class="stat-meta"><div class="stat-label">Next Due</div><div class="stat-value">${pendingCount ? Edu.fmtShort(Edu.dateFromKey(Edu.fees.filter(function(x){return x.status!=='paid';}).sort(function(a,b){return a.due.localeCompare(b.due);})[0].due)) : "—"}</div><div class="stat-sub">Stay on track to avoid late fees</div></div></div>
      </div>
      <div class="filter-row">
        ${filters.map(function(x){ return `<button class="chip ${f === x[0] ? "active" : ""}" data-act="fees-filter" data-val="${x[0]}">${x[1]}</button>`; }).join("")}
      </div>
      <div class="fee-list">${rows || '<div class="card empty">No fees in this view.</div>'}</div>
      <div class="card"><div class="muted-note">Payments shown here are a demo flow (no real money is charged). When a real payment gateway is connected, receipts and status will be confirmed by the backend.</div></div>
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
      const teacher = Edu.TEACHERS[c.subject] ? Edu.TEACHERS[c.subject].name : "Student Office";
      return `<div class="card help-row">
        <div class="help-main">
          <div class="help-title">${esc(c.category)} issue · ${esc(c.subject)}</div>
          <div class="help-meta">
            <span class="subject-tag">${esc(c.subject)}</span>
            <span>·</span><span>Teacher: ${esc(teacher)}</span>
            <span>·</span><span>Raised ${Edu.fmtDate(Edu.dateFromKey(c.created))}</span>
          </div>
          <div class="help-msg">${esc(c.message)}</div>
          ${c.response ? `<div class="help-response"><b>Response:</b> ${esc(c.response)}</div>` : `<div class="muted-note">No response yet. Your concern has been shared with the concerned teacher.</div>`}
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
                ${Edu.SUBJECTS.map(function(s){ return `<option value="${esc(s)}">${esc(s)} (${esc((Edu.TEACHERS[s]||{}).name || "TBA")})</option>`; }).join("")}
                <option value="General">General / Not subject-specific</option>
              </select>
            </div>
            <div class="field field-span-2"><label>Describe your problem</label>
              <textarea name="message" required placeholder="Example: My attendance for Dec 3 was marked absent but I was present in class."></textarea>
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
          ${c.status === "pending" ? `<button class="btn btn-primary btn-sm" data-act="cert-approve" data-id="${c.id}">Approve (Teacher)</button><button class="btn btn-ghost btn-sm" data-act="cert-reject" data-id="${c.id}">Reject</button>` : ``}
        </div>
      </div>`;
    }).join("");

    return `
      <div class="split-grid">
      <div class="card form-card">
        <div class="card-head">
          <div><div class="card-title">Upload Medical Certificate</div><div class="card-sub">Submit your certificate. Once a teacher approves it, attendance for those sick days is updated automatically to Medical Leave.</div></div>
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
              <div class="muted-note">Demo: the file name is saved locally for review. In production, the file would be uploaded to secure storage.</div>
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

  const renderers = {
    dashboard: renderDashboard,
    attendance: renderAttendance,
    marks: renderMarks,
    assignments: renderAssignments,
    projects: renderProjects,
    fees: renderFees,
    help: renderHelp,
    medical: renderMedical
  };

  function setView(name){
    const key = (TITLES[name] && renderers[name]) ? name : "dashboard";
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
    if(dashTrend){ Edu.charts.area(dashTrend, Edu.attTrend(30)); }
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function route(){
    const h = (location.hash || "#/").replace(/^#/, "");
    const key = h.replace(/^\//, "") || "dashboard";
    setView(key);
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
    if(act === "assign-status"){
      const a = Edu.assignments.find(function(x){ return x.id === id; });
      if(a){ a.status = status; Edu.save(); toast("Assignment updated"); }
      setView("assignments");
      return;
    }
    if(act === "upload-pdf"){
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
      closeModal();
      return;
    }
    if(act === "fees-filter"){
      Edu.state.feesFilter = val;
      Edu.save();
      setView("fees");
      return;
    }
    if(act === "pay-fee"){
      Edu.state.payFeeId = id;
      openModal("pay-fee");
      return;
    }
    if(act === "confirm-pay"){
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
    if(act === "cert-approve"){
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
    if(type === "concern"){
      const category = form.querySelector('[name="category"]').value;
      const subject = form.querySelector('[name="subject"]').value;
      const message = form.querySelector('[name="message"]').value.trim();
      if(!message){ toast("Please describe your problem"); return; }
      Edu.concerns.unshift({ id:"c"+Date.now(), category:category, subject:subject, message:message, status:"open", created:Edu.todayKey(), response:"" });
      Edu.save();
      toast("Concern submitted — your teacher will review it");
      setView("help");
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
  const NAV_SECTIONS = [
    { label: "Academics", items: NAV_ITEMS.slice(0, 5) },
    { label: "Student Services", items: NAV_ITEMS.slice(5) }
  ];
  document.getElementById("sideNav").innerHTML = NAV_SECTIONS.map(function(sec){
    return `<div class="nav-section">${sec.label}</div>` + sec.items.map(function(n){
      return `<button class="nav-item" data-act="nav" data-to="${n.path}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${n.icon}"/></svg><span class="nav-label">${n.label}</span></button>`;
    }).join("");
  }).join("");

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
  document.getElementById("bellBtn").addEventListener("click", function(){ toast("You're all caught up!"); });

  window.addEventListener("hashchange", route);
  document.getElementById("topbarDate").textContent = Edu.fmtFull(new Date());
  route();
})();
