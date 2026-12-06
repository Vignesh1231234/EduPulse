/* ============ EduPulse · Data Layer ============ */
window.Edu = window.Edu || {};

Edu.SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Computer Science",
  "English",
  "History"
];

Edu.TEACHERS = {
  "Mathematics":      { name: "Dr. Priya Nair",    email: "priya.nair@college.edu" },
  "Physics":          { name: "Prof. Rajesh Iyer", email: "rajesh.iyer@college.edu" },
  "Chemistry":        { name: "Dr. Meera Kulkarni",email: "meera.k@college.edu" },
  "Computer Science": { name: "Prof. Anil Kumar",  email: "anil.kumar@college.edu" },
  "English":          { name: "Ms. Sarah Thomas",  email: "sarah.t@college.edu" },
  "History":          { name: "Dr. Vikram Rao",    email: "vikram.rao@college.edu" }
};

Edu.user = {
  name: "Vignesh V",
  usn: "1NH23CS294", // login identifier only; not shown as the profile ID
  studentId: "STU-DEMO-01", // display identifier shown in profile (not the USN)
  roll: "CS-2024-087",
  cls: "Batch of 2026",
  branch: "Computer Science",
  semester: "6th Semester",
  email: "vignesh.v@college.edu",
  phone: "+91 98765 43210",
  dob: "2005-04-18",
  mentor: "Dr. Priya Nair"
};

Edu.state = {
  subject: "Mathematics",
  month: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selected: null,
  assignFilter: "all",
  concernFilter: "all",
  certFilter: "all",
  feesFilter: "all",
  notesSubject: "Mathematics",
  papersSubject: "Mathematics",
  marketFilter: "all"
};

/* ---------------- date helpers ---------------- */
function pad(n){ return String(n).padStart(2, "0"); }
function dateKey(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function todayKey(){ return dateKey(new Date()); }
function addDays(d, n){ const c = new Date(d); c.setDate(c.getDate()+n); return c; }
function dateFromKey(k){ const p = k.split("-").map(Number); return new Date(p[0], p[1]-1, p[2]); }
function daysInMonth(year, month){ return new Date(year, month+1, 0).getDate(); }
function firstDow(year, month){ return new Date(year, month, 1).getDay(); }
function monthKey(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1); }

function hashStr(s){ let h=0; for(let i=0;i<s.length;i++){ h=(h*31 + s.charCodeAt(i))|0; } return Math.abs(h)||1; }
function rng(seed){ let s=hashStr(seed); return function(){ s=(s*9301+49297)%233280; return s/233280; }; }

function fmtDate(d){ return d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}); }
function fmtShort(d){ return d.toLocaleDateString("en-US",{month:"short",day:"numeric"}); }
function fmtFull(d){ return d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"}); }
function dayName(d){ return d.toLocaleDateString("en-US",{weekday:"short"}); }
function daysFromNow(n){ const d=new Date(); d.setDate(d.getDate()+n); return d; }
function keyFromNow(n){ return dateKey(daysFromNow(n)); }

Edu.fmtDate = fmtDate;
Edu.fmtShort = fmtShort;
Edu.fmtFull = fmtFull;
Edu.dayName = dayName;
Edu.keyFromNow = keyFromNow;
Edu.dateFromKey = dateFromKey;
Edu.dateKey = dateKey;
Edu.daysInMonth = daysInMonth;
Edu.firstDow = firstDow;
Edu.todayKey = todayKey;

Edu.timeOfDay = function(){
  const h = new Date().getHours();
  if(h<12) return "morning";
  if(h<17) return "afternoon";
  return "evening";
};

/* ---------------- attendance ---------------- */
Edu.att = {};

(function seedAttendance(){
  const now = new Date();
  Edu.SUBJECTS.forEach(sub=>{
    Edu.att[sub] = {};
    for(let i=60;i>=0;i--){
      const d = addDays(now,-i);
      const dk = dateKey(d);
      const r = rng(sub+"#"+dk)();
      const st = r<0.70 ? "P" : (r<0.83 ? "L" : "A");
      Edu.att[sub][dk] = st;
    }
  });
})();

function statusOf(sub, dk){ const m = Edu.att[sub]; return (m && m[dk]) ? m[dk] : null; }
Edu.statusOf = statusOf;
function setStatus(sub, dk, st){ if(!Edu.att[sub]) Edu.att[sub]={}; Edu.att[sub][dk]=st; Edu.save(); }
Edu.setStatus = setStatus;

/* Attendance policy (one definition, used by every view):
 *   Present and Late count as attended.
 *   Approved medical leave counts as attended (excused).
 *   Cancelled classes are excluded completely.
 *   Rate = attended / (attended + absent), rounded.
 * Subject chips, the dashboard, eligibility and the assistant all read this. */
Edu.ATTENDANCE_POLICY = {
  label: "Late classes count as attended · approved medical leave counts as attended · cancelled classes are excluded",
  formula: "rate = (Present + Late + Medical) ÷ (Present + Late + Medical + Absent)"
};

function attendedOf(c){ return (c.present||0) + (c.late||0) + (c.medical||0); }

function subjectStats(sub){
  const map = Edu.att[sub] || {};
  let p=0,l=0,a=0,ml=0,cx=0,t=0;
  for(const dk in map){
    if(dk > todayKey()) continue;
    const st = map[dk];
    if(st === "C"){ cx++; continue; }
    if(st!=="P" && st!=="L" && st!=="A" && st!=="ML") continue;
    t++;
    if(st==="P") p++; else if(st==="L") l++; else if(st==="ML") ml++; else a++;
  }
  const counts = { present:p, late:l, absent:a, medical:ml, cancelled:cx, total:t };
  const attended = attendedOf(counts);
  const held = attended + a;
  counts.attended = attended;
  counts.held = held;
  counts.rate = held>0 ? Math.round((100*attended)/held) : 0;
  return counts;
}
Edu.getSubjectStats = subjectStats;
Edu.subjectStats = subjectStats;

Edu.overallAttendance = function(){
  let p=0,l=0,a=0,ml=0,cx=0,t=0;
  Edu.SUBJECTS.forEach(sub=>{ const s = subjectStats(sub); p+=s.present; l+=s.late; a+=s.absent; ml+=(s.medical||0); cx+=(s.cancelled||0); t+=s.total; });
  const counts = { present:p, late:l, absent:a, medical:ml, cancelled:cx, total:t };
  const attended = attendedOf(counts);
  const held = attended + a;
  counts.attended = attended;
  counts.held = held;
  counts.rate = held>0 ? Math.round((100*attended)/held) : 0;
  return counts;
};

Edu.attTrend = function(days){
  days = days || 30;
  const now = new Date();
  const daily = [];
  for(let i=days-1;i>=0;i--){
    const d = addDays(now,-i);
    const dk = dateKey(d);
    let p=0,a=0;
    Edu.SUBJECTS.forEach(sub=>{ const st=(Edu.att[sub]||{})[dk]; if(st==="P" || st==="L" || st==="ML") p++; else if(st==="A") a++; });
    daily.push({ key:dk, label: fmtShort(d), value: (p+a)>0 ? Math.round((100*p)/(p+a)) : 0 });
  }
  // 7-day rolling average so the trend is stable and reconciles with overall attendance
  return daily.map(function(point, i){
    const windowSlice = daily.slice(Math.max(0, i-6), i+1);
    const avg = Math.round(windowSlice.reduce(function(sum, x){ return sum + x.value; }, 0) / windowSlice.length);
    return { key: point.key, label: point.label, daily: point.value, value: avg };
  });
};

/* ---------------- marks ---------------- */
Edu.marks = {};

(function seedMarks(){
  Edu.marks = {
    "Mathematics": { score: 82, max: 100, exams: [ {name:"Midterm",score:80,max:100}, {name:"Final",score:84,max:100} ] },
    "Physics":     { score: 74, max: 100, exams: [ {name:"Midsem",score:71,max:100}, {name:"Lab",score:76,max:100} ] },
    "Chemistry":   { score: 88, max: 100, exams: [ {name:"Midterm",score:85,max:100}, {name:"Final",score:91,max:100} ] },
    "Computer Science": { score: 91, max: 100, exams: [ {name:"Midterm",score:89,max:100}, {name:"Final",score:93,max:100} ] },
    "English":     { score: 68, max: 100, exams: [ {name:"Essay",score:64,max:100} ] },
    "History":     { score: 79, max: 100, exams: [ {name:"Module Quiz",score:79,max:100} ] }
  };
})();

Edu.gradeOf = function(pct){
  pct = pct || 0;
  if(pct>=97) return { letter:"A+", points:4.0, label:"Outstanding" };
  if(pct>=90) return { letter:"A",  points:4.0, label:"Excellent" };
  if(pct>=83) return { letter:"A-", points:3.7, label:"Very Good" };
  if(pct>=80) return { letter:"B+", points:3.3, label:"Good" };
  if(pct>=70) return { letter:"B",  points:3.0, label:"Above Average" };
  if(pct>=60) return { letter:"B-", points:2.7, label:"Average" };
  if(pct>=50) return { letter:"C+", points:2.3, label:"Below Average" };
  if(pct>=40) return { letter:"C",  points:2.0, label:"Pass" };
  return { letter:"F", points:0.0, label:"Fail" };
};

/* One derivation for the headline, the chart and the detail list. */
Edu.subjectMarkDetail = function(sub){
  const m = Edu.marks[sub] || {};
  const exams = m.exams || [];
  const earned = exams.reduce(function(s,e){ return s + (Number(e.score)||0); }, 0);
  const possible = exams.reduce(function(s,e){ return s + (Number(e.max)||0); }, 0);
  const official = m.max ? { score: Number(m.score)||0, max: Number(m.max), pct: Math.round(100*(Number(m.score)||0)/Number(m.max)) } : null;
  const pct = possible > 0 ? Math.min(100, Math.round(100*earned/possible)) : (official ? official.pct : 0);
  return {
    earned: possible > 0 ? earned : null,
    possible: possible > 0 ? possible : null,
    pct: pct,
    examCount: exams.length,
    official: official,
    differs: Boolean(official && possible > 0 && official.score !== earned)
  };
};

Edu.subjectPercent = function(sub){ return Edu.subjectMarkDetail(sub).pct; };

Edu.overallMarks = function(){
  let sum=0, count=0, best=null, worst=null;
  Edu.SUBJECTS.forEach(sub=>{
    const p = Edu.subjectPercent(sub);
    sum += p; count++;
    if(!best || p>best.p) best = { sub: sub, p: p };
    if(!worst || p<worst.p) worst = { sub: sub, p: p };
  });
  const avg = count>0 ? Math.round(sum/count) : 0;
  const g = Edu.gradeOf(avg);
  return { avg: avg, grade: g, best: best, worst: worst };
};

/* ---------------- assignments ---------------- */
Edu.assignments = [
  { id:"a1", title:"Linear Algebra — Problem Set #5", subject:"Mathematics", due: Edu.keyFromNow(-2), status:"pending", points:20, review:"pending" },
  { id:"a2", title:"Physics Lab Report: Simple Pendulum", subject:"Physics", due: Edu.keyFromNow(-6), status:"graded", points:30, grade:27, review:"approved", feedback:"Well-structured report. Good error analysis." },
  { id:"a3", title:"Data Structures — Final Project Proposal", subject:"Computer Science", due: Edu.keyFromNow(2), status:"pending", points:50, review:"pending" },
  { id:"a4", title:"Chemistry — Reaction Mechanisms Worksheet", subject:"Chemistry", due: Edu.keyFromNow(5), status:"pending", points:20, review:"pending" },
  { id:"a5", title:"English — Victorian Novel Essay", subject:"English", due: Edu.keyFromNow(8), status:"pending", points:40, review:"pending" },
  { id:"a6", title:"History — Module 7 Quiz", subject:"History", due: Edu.keyFromNow(-9), status:"submitted", points:10, review:"rejected", feedback:"Answer sheet was missing. Please attach it and resubmit." }
];

Edu.effectiveStatus = function(a){ if(a.status==="needs_revision") return "needs_revision"; return (a.status==="pending" && a.due < Edu.todayKey()) ? "overdue" : a.status; };
Edu.fmtDateTime = function(iso){
  if(!iso) return "unknown time";
  const d = new Date(iso);
  if(isNaN(d.getTime())) return Edu.fmtDate(Edu.dateFromKey(iso));
  return d.toLocaleString("en-IN", { day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit" });
};

/* ---------------- projects ---------------- */
Edu.projects = [
  {
    id:"p1", name:"AI Study Assistant", status:"active", progress:50,
    desc:"An intelligent assistant that generates practice questions, quizzes and summaries from lecture notes using RAG.",
    tech:["React","Python","ML"], deadline: Edu.keyFromNow(30),
    members:["AS","RV","MK"],
    tasks:[{id:"t1",title:"Ingest lecture PDFs",done:true},{id:"t2",title:"Vector DB setup",done:true},{id:"t3",title:"Quiz generator model",done:false},{id:"t4",title:"Web UI",done:false}]
  },
  {
    id:"p2", name:"Robotics Club Bot", status:"planning", progress:50,
    desc:"Autonomous delivery bot for the campus lab with obstacle avoidance and line following modules.",
    tech:["ROS","C++","Arduino"], deadline: Edu.keyFromNow(45),
    members:["AS","JK","PW"],
    tasks:[{id:"t1",title:"Concept & design review",done:true},{id:"t2",title:"Chassis build",done:false}]
  },
  {
    id:"p3", name:"Campus Event Website", status:"completed", progress:100,
    desc:"Official website and ticketing for the annual TechFest &#x2014; built and shipped in 3 weeks.",
    tech:["Next.js","Tailwind","Vercel"], deadline: Edu.keyFromNow(-20),
    members:["AS","RV","MK","JN"],
    tasks:[{id:"t1",title:"Design & branding",done:true},{id:"t2",title:"Pages & components",done:true},{id:"t3",title:"Launch & event day ops",done:true}]
  }
];

/* ---------------- help centre / concerns ---------------- */
/* Correction tracker: each concern has a reference, an owner, evidence and a
 * status history, so students can follow up without sending another message. */
Edu.concerns = [
  { id:"c1", ref:"EP-C1-4821", category:"Attendance", subject:"Mathematics", record:"Nov 28 · absent marked", message:"My attendance for Nov 28 was marked absent but I was present.", status:"open", created: Edu.keyFromNow(-3), response:"",
    owner:"Dr. Priya Nair", evidence:null,
    history:[ { at: Edu.keyFromNow(-3), status:"open", note:"Request received", by:"Student" } ] },
  { id:"c2", ref:"EP-C2-7310", category:"Marks", subject:"Physics", record:"Midsem · 71/100", message:"Midsem marks show 71 but my paper total is 74. Please verify.", status:"in_review", created: Edu.keyFromNow(-5), response:"Forwarded to Prof. Rajesh Iyer for verification.",
    owner:"Prof. Rajesh Iyer", evidence:"physics-paper.pdf",
    history:[ { at: Edu.keyFromNow(-5), status:"open", note:"Request received", by:"Student" }, { at: Edu.keyFromNow(-4), status:"in_review", note:"Forwarded to the subject teacher", by:"Student Office" } ] }
];

/* ---------------- fees ---------------- */
Edu.fees = [
  { id:"f1", title:"Tuition Fee (Semester 6)", amount: 45000, due: Edu.keyFromNow(10), status:"pending", category:"Tuition" },
  { id:"f2", title:"Exam Fee", amount: 2500, due: Edu.keyFromNow(5), status:"pending", category:"Exam" },
  { id:"f3", title:"ID Card Replacement", amount: 300, due: Edu.keyFromNow(-2), status:"pending", category:"ID Card" },
  { id:"f4", title:"Library Fine", amount: 150, due: Edu.keyFromNow(7), status:"pending", category:"Library" },
  { id:"f5", title:"Lab Fee (Computer Science)", amount: 1800, due: Edu.keyFromNow(-15), status:"paid", category:"Lab", paidOn: Edu.keyFromNow(-18), receipt:"RCPT-10021" }
];

/* ---------------- medical certificates ---------------- */
Edu.medicalCerts = [
  { id:"m1", subject:"All Subjects", from: Edu.keyFromNow(-10), to: Edu.keyFromNow(-9), reason:"Fever and cold", fileName:"medical-note-nov.pdf", status:"approved", reviewedBy:"Dr. Priya Nair", note:"Approved. Attendance updated.", submittedOn: Edu.keyFromNow(-9) }
];

/* ---------------- notes ---------------- */
Edu.notes = [
  { id:"nt1", subject:"Mathematics", title:"Linear Algebra — Complete Notes", type:"PDF", size:"2.4 MB", date: Edu.keyFromNow(-12) },
  { id:"nt2", subject:"Mathematics", title:"Probability Cheat Sheet", type:"PDF", size:"640 KB", date: Edu.keyFromNow(-4) },
  { id:"nt3", subject:"Physics", title:"Simple Pendulum Lab Manual", type:"PDF", size:"1.1 MB", date: Edu.keyFromNow(-20) },
  { id:"nt4", subject:"Physics", title:"Electromagnetism Slides", type:"PPTX", size:"5.2 MB", date: Edu.keyFromNow(-7) },
  { id:"nt5", subject:"Chemistry", title:"Reaction Mechanisms Summary", type:"PDF", size:"980 KB", date: Edu.keyFromNow(-15) },
  { id:"nt6", subject:"Computer Science", title:"Data Structures Handbook", type:"PDF", size:"3.8 MB", date: Edu.keyFromNow(-9) },
  { id:"nt7", subject:"Computer Science", title:"Graph Algorithms Notes", type:"PDF", size:"1.6 MB", date: Edu.keyFromNow(-2) },
  { id:"nt8", subject:"English", title:"Victorian Novel Study Guide", type:"PDF", size:"720 KB", date: Edu.keyFromNow(-18) },
  { id:"nt9", subject:"History", title:"Modern India Timeline", type:"PDF", size:"1.3 MB", date: Edu.keyFromNow(-6) }
];

/* ---------------- activity points ---------------- */
Edu.activityMax = 100;
Edu.activityPoints = [
  { id:"ap1", name:"Smart India Hackathon", from: Edu.keyFromNow(-60), to: Edu.keyFromNow(-58), desc:"Built an accessibility assistant for visually impaired students.", points: 25, files:["sih-certificate.pdf","project-demo.mp4"], status:"approved" },
  { id:"ap2", name:"NSS Blood Donation Camp", from: Edu.keyFromNow(-30), to: Edu.keyFromNow(-30), desc:"Volunteered at the college blood donation camp.", points: 10, files:["nss-certificate.pdf"], status:"approved" },
  { id:"ap3", name:"Inter-College Robotics Meet", from: Edu.keyFromNow(-14), to: Edu.keyFromNow(-12), desc:"Competed with the Robotics Club line-following bot.", points: 15, files:["robotics-certificate.pdf","team-photo.jpg"], status:"pending" }
];

/* ---------------- exam history ---------------- */
Edu.exams = [
  { id:"ex1", name:"Midterm Exam", subject:"Mathematics", date: Edu.keyFromNow(-45), score:"80 / 100", grade:"A", result:"Passed" },
  { id:"ex2", name:"Midsem Exam", subject:"Physics", date: Edu.keyFromNow(-44), score:"71 / 100", grade:"B+", result:"Passed" },
  { id:"ex3", name:"Midterm Exam", subject:"Chemistry", date: Edu.keyFromNow(-43), score:"85 / 100", grade:"A", result:"Passed" },
  { id:"ex4", name:"Midterm Exam", subject:"Computer Science", date: Edu.keyFromNow(-42), score:"89 / 100", grade:"A", result:"Passed" },
  { id:"ex5", name:"Essay Review", subject:"English", date: Edu.keyFromNow(-40), score:"64 / 100", grade:"B-", result:"Passed" },
  { id:"ex6", name:"Module Quiz", subject:"History", date: Edu.keyFromNow(-38), score:"79 / 100", grade:"B", result:"Passed" },
  { id:"ex7", name:"Semester 5 Finals", subject:"Computer Science", date: Edu.keyFromNow(-120), score:"93 / 100", grade:"A+", result:"Passed" },
  { id:"ex8", name:"Makeup Exam", subject:"Mathematics", date: Edu.keyFromNow(-100), score:"62 / 100", grade:"C+", result:"Passed" }
];

/* ---------------- semester marks ---------------- */
Edu.semesters = [
  { sem:1, year:"1st Year", sgpa:7.92, credits:19, status:"cleared" },
  { sem:2, year:"1st Year", sgpa:8.18, credits:19, status:"cleared" },
  { sem:3, year:"2nd Year", sgpa:8.06, credits:19, status:"cleared" },
  { sem:4, year:"2nd Year", sgpa:8.43, credits:19, status:"cleared" },
  { sem:5, year:"3rd Year", sgpa:8.61, credits:20, status:"cleared" },
  { sem:6, year:"3rd Year", sgpa:null, credits:0, status:"in progress" },
  { sem:7, year:"4th Year", sgpa:null, credits:0, status:"upcoming" },
  { sem:8, year:"4th Year", sgpa:null, credits:0, status:"upcoming" }
];

Edu.cgpaFromSemesters = function(){
  const done = Edu.semesters.filter(function(s){ return s.sgpa != null; });
  const cr = done.reduce(function(n,s){ return n + s.credits; }, 0);
  const pts = done.reduce(function(n,s){ return n + s.sgpa * s.credits; }, 0);
  return cr ? Math.round((pts / cr) * 100) / 100 : 0;
};

/* ---------------- proctorship timetable ---------------- */
Edu.proctorship = [
  { id:"pr1", date: Edu.keyFromNow(3), time:"09:30 AM – 12:30 PM", room:"Room B-204", exam:"Semester 6 Midterms · Physics", duty:"Invigilator" },
  { id:"pr2", date: Edu.keyFromNow(5), time:"02:00 PM – 05:00 PM", room:"Room A-110", exam:"Semester 6 Midterms · Chemistry", duty:"Invigilator" },
  { id:"pr3", date: Edu.keyFromNow(12), time:"09:30 AM – 12:30 PM", room:"Room C-301", exam:"Internal Assessment · Mathematics", duty:"Assistant" },
  { id:"pr4", date: Edu.keyFromNow(19), time:"02:00 PM – 05:00 PM", room:"Room B-204", exam:"Semester 6 Midterms · Computer Science", duty:"Invigilator" }
];

/* ---------------- holiday list ---------------- */
Edu.holidays = [
  { id:"hd1", date: "2026-01-01", name: "New Year's Day", type:"Public" },
  { id:"hd2", date: "2026-01-26", name: "Republic Day", type:"National" },
  { id:"hd3", date: "2026-03-04", name: "Holi", type:"Festival" },
  { id: "hd4", date: "2026-08-15", name: "Independence Day", type:"National" },
  { id: "hd5", date: "2026-10-02", name: "Gandhi Jayanti", type:"National" },
  { id: "hd6", date: "2026-10-20", name: "Diwali", type:"Festival" },
  { id: "hd7", date: "2026-11-01", name: "Kannada Rajyotsava", type:"State" },
  { id: "hd8", date: "2026-12-25", name: "Christmas", type:"Festival" },
  { id: "hd9", date: "2027-01-01", name: "New Year's Day", type:"Public" },
  { id: "hd10", date: "2027-01-26", name: "Republic Day", type:"National" }
];

/* ---------------- backlogs ---------------- */
Edu.backlogs = [
  { id:"bk1", subject:"Physics", code:"PH202", status:"active", attempts: 1, exam:"Makeup Exam · Jan 2027" },
  { id:"bk2", subject:"Chemistry", code:"CH203", status:"pending", attempts: 1, exam:"Result awaited" },
  { id:"bk3", subject:"Mathematics", code:"MA201", status:"cleared", attempts: 2, exam:"Cleared on " + fmtShort(dateFromKey(Edu.keyFromNow(-100))) },
  { id:"bk4", subject:"English", code:"EN102", status:"cleared", attempts: 1, exam:"Cleared on " + fmtShort(dateFromKey(Edu.keyFromNow(-200))) }
];

/* ---------------- notifications ---------------- */
/* Every notification links to the exact record it is about (view + target). */
Edu.notifications = [
  { id:"no1", category:"Marks", title:"Marks updated", msg:"Physics midsem marks were published.", time: Edu.keyFromNow(-1), read: false, view:"marks", target:"/marks" },
  { id:"no2", category:"Assignments", title:"Assignment graded", msg:"Physics Lab Report: 27/30 · approved.", time: Edu.keyFromNow(-2), read: false, view:"assignments", target:"/assignments/a2" },
  { id:"no3", category:"Medical", title:"Medical certificate approved", msg:"Your medical leave was approved by Dr. Priya Nair.", time: Edu.keyFromNow(-9), read: true, view:"medical", target:"/medical" },
  { id:"no4", category:"Fees", title:"Fee reminder", msg:"Exam fee of ₹2,500 is due in 5 days.", time: Edu.keyFromNow(-1), read: true, view:"fees", target:"/fees" },
  { id:"no5", category:"Assignments", title:"Deadline revised", msg:"Linear Algebra — Problem Set #5 moved.", oldDate: Edu.keyFromNow(-4), newDate: Edu.keyFromNow(2), time: Edu.keyFromNow(-1), read: false, view:"assignments", target:"/assignments/a1" }
];

/* Notification preferences: muted categories are hidden, digest controls
 * how they are delivered. Saved with the rest of the state. */
Edu.notifCategories = ["Marks", "Assignments", "Medical", "Fees", "Sync"];
Edu.notifPrefs = { muted: [], digest: "instant" };

/* ---------------- login ---------------- */
Edu.logins = {};
Edu.session = null;

/* ---------------- academics & eligibility ---------------- */
Edu.academics = { cgpa: 8.24, sgpa: 8.61, creditsEarned: 96, creditsTotal: 120 };
Edu.eligibilityRules = {
  minAttendance: 75,
  minInternal: 40,
  minCgpa: 6.0,
  scholarshipCgpa: 8.0,
  placementCgpa: 6.5,
  honorsCgpa: 9.0
};

/* ---------------- previous year papers ---------------- */
Edu.papers = [
  { id:"pp1", subject:"Mathematics", year:2025, exam:"Semester 5 Finals", code:"MA501", questions:[
    { topic:"Linear Algebra", marks:12, difficulty:"Medium" }, { topic:"Probability", marks:10, difficulty:"Hard" },
    { topic:"Differential Equations", marks:10, difficulty:"Medium" }, { topic:"Numerical Methods", marks:8, difficulty:"Easy" } ]},
  { id:"pp2", subject:"Mathematics", year:2024, exam:"Semester 5 Finals", code:"MA501", questions:[
    { topic:"Linear Algebra", marks:14, difficulty:"Hard" }, { topic:"Probability", marks:8, difficulty:"Medium" },
    { topic:"Complex Analysis", marks:10, difficulty:"Medium" }, { topic:"Numerical Methods", marks:8, difficulty:"Easy" } ]},
  { id:"pp3", subject:"Physics", year:2025, exam:"Semester 5 Finals", code:"PH501", questions:[
    { topic:"Electromagnetism", marks:12, difficulty:"Medium" }, { topic:"Quantum Mechanics", marks:12, difficulty:"Hard" },
    { topic:"Thermodynamics", marks:8, difficulty:"Easy" }, { topic:"Optics", marks:8, difficulty:"Medium" } ]},
  { id:"pp4", subject:"Physics", year:2024, exam:"Semester 5 Finals", code:"PH501", questions:[
    { topic:"Electromagnetism", marks:10, difficulty:"Medium" }, { topic:"Quantum Mechanics", marks:10, difficulty:"Hard" },
    { topic:"Optics", marks:10, difficulty:"Medium" }, { topic:"Modern Physics", marks:10, difficulty:"Medium" } ]},
  { id:"pp5", subject:"Chemistry", year:2025, exam:"Semester 5 Finals", code:"CH501", questions:[
    { topic:"Organic Reactions", marks:12, difficulty:"Medium" }, { topic:"Thermodynamics", marks:10, difficulty:"Medium" },
    { topic:"Electrochemistry", marks:10, difficulty:"Hard" }, { topic:"Polymers", marks:8, difficulty:"Easy" } ]},
  { id:"pp6", subject:"Chemistry", year:2024, exam:"Semester 5 Finals", code:"CH501", questions:[
    { topic:"Organic Reactions", marks:10, difficulty:"Hard" }, { topic:"Electrochemistry", marks:12, difficulty:"Medium" },
    { topic:"Polymers", marks:10, difficulty:"Easy" }, { topic:" Spectroscopy", marks:8, difficulty:"Medium" } ]},
  { id:"pp7", subject:"Computer Science", year:2025, exam:"Semester 5 Finals", code:"CS501", questions:[
    { topic:"Data Structures", marks:12, difficulty:"Medium" }, { topic:"Graph Algorithms", marks:12, difficulty:"Hard" },
    { topic:"DBMS", marks:10, difficulty:"Medium" }, { topic:"Operating Systems", marks:8, difficulty:"Medium" } ]},
  { id:"pp8", subject:"Computer Science", year:2024, exam:"Semester 5 Finals", code:"CS501", questions:[
    { topic:"Data Structures", marks:10, difficulty:"Medium" }, { topic:"Graph Algorithms", marks:10, difficulty:"Hard" },
    { topic:"DBMS", marks:8, difficulty:"Medium" }, { topic:"Computer Networks", marks:12, difficulty:"Medium" } ]},
  { id:"pp9", subject:"English", year:2025, exam:"Semester 5 Finals", code:"EN501", questions:[
    { topic:"Victorian Novel", marks:12, difficulty:"Medium" }, { topic:"Essay Writing", marks:10, difficulty:"Easy" },
    { topic:"Poetry Analysis", marks:10, difficulty:"Medium" }, { topic:"Comprehension", marks:8, difficulty:"Easy" } ]},
  { id:"pp10", subject:"English", year:2024, exam:"Semester 5 Finals", code:"EN501", questions:[
    { topic:"Victorian Novel", marks:10, difficulty:"Medium" }, { topic:"Poetry Analysis", marks:12, difficulty:"Medium" },
    { topic:"Essay Writing", marks:10, difficulty:"Easy" }, { topic:"Grammar", marks:8, difficulty:"Easy" } ]},
  { id:"pp11", subject:"History", year:2025, exam:"Semester 5 Finals", code:"HI501", questions:[
    { topic:"Modern India", marks:12, difficulty:"Medium" }, { topic:"World Wars", marks:10, difficulty:"Medium" },
    { topic:"Mughal Era", marks:10, difficulty:"Easy" }, { topic:"Independence Movement", marks:8, difficulty:"Medium" } ]},
  { id:"pp12", subject:"History", year:2024, exam:"Semester 5 Finals", code:"HI501", questions:[
    { topic:"Modern India", marks:10, difficulty:"Medium" }, { topic:"Independence Movement", marks:12, difficulty:"Medium" },
    { topic:"World Wars", marks:8, difficulty:"Medium" }, { topic:"Ancient India", marks:10, difficulty:"Easy" } ]}
];

/* ---------------- resource marketplace ---------------- */
Edu.resources = [
  { id:"rs1", title:"DBMS Lab Manual", subject:"Computer Science", type:"Manual", uploader:"Aarav S.", downloads:34, rating:4.6, date: Edu.keyFromNow(-8) },
  { id:"rs2", title:"Physics Lab Record (all experiments)", subject:"Physics", type:"Lab Notes", uploader:"Sneha K.", downloads:51, rating:4.8, date: Edu.keyFromNow(-12) },
  { id:"rs3", title:"Linear Algebra Solved Question Bank", subject:"Mathematics", type:"Study Material", uploader:"Ravi M.", downloads:67, rating:4.4, date: Edu.keyFromNow(-5) },
  { id:"rs4", title:"Operating Systems Cheat Sheet", subject:"Computer Science", type:"Study Material", uploader:"Vikram J.", downloads:45, rating:4.7, date: Edu.keyFromNow(-3) },
  { id:"rs5", title:"Organic Chemistry Reaction Map", subject:"Chemistry", type:"Notes", uploader:"Meera P.", downloads:29, rating:4.3, date: Edu.keyFromNow(-15) },
  { id:"rs6", title:"Victorian Novel Summary Notes", subject:"English", type:"Notes", uploader:"Ananya R.", downloads:18, rating:4.1, date: Edu.keyFromNow(-6) }
];

/* ---------------- developer network ---------------- */
Edu.developers = [
  { id:"dv1", name:"Sneha Kulkarni", year:"3rd Year CSE", skills:["React","Node.js","MongoDB"], looking:"Frontend teammate", project:"Campus Event App", contact:"sneha.k@college.edu", joined:false },
  { id:"dv2", name:"Ravi Menon", year:"3rd Year CSE", skills:["Python","ML","TensorFlow"], looking:"ML engineer for hackathon", project:"AI Study Assistant", contact:"ravi.m@college.edu", joined:false },
  { id:"dv3", name:"Vikram Joshi", year:"2nd Year ISE", skills:["Java","Spring Boot","SQL"], looking:"Backend partner", project:"Library Management System", contact:"vikram.j@college.edu", joined:false },
  { id:"dv4", name:"Ananya Rao", year:"4th Year CSE", skills:["UI/UX","Figma","Flutter"], looking:"Mobile dev teammate", project:"Mental Health App", contact:"ananya.r@college.edu", joined:false },
  { id:"dv5", name:"Karthik Nair", year:"2nd Year ECE", skills:["Arduino","C++","ROS"], looking:"Hardware + ML team", project:"Robotics Club Bot", contact:"karthik.n@college.edu", joined:false }
];

/* ---------------- campus marketplace ---------------- */
Edu.books = [
  { id:"bk1", title:"Engineering Mathematics III", author:"B.S. Grewal", price:280, condition:"Good", seller:"Ravi M. (CSE)", contact:"ravi.m@college.edu", status:"available" },
  { id:"bk2", title:"Introduction to Algorithms", author:"CLRS", price:650, condition:"Like New", seller:"Sneha K. (CSE)", contact:"sneha.k@college.edu", status:"available" },
  { id:"bk3", title:"Operating System Concepts", author:"Silberschatz", price:420, condition:"Fair", seller:"Vikram J. (ISE)", contact:"vikram.j@college.edu", status:"available" },
  { id:"bk4", title:"Higher Engineering Mathematics", author:"B.S. Grewal", price:210, condition:"Good", seller:"Ananya R. (CSE)", contact:"ananya.r@college.edu", status:"sold" },
  { id:"bk5", title:"Concepts of Physics Vol 1", author:"H.C. Verma", price:180, condition:"Good", seller:"Karthik N. (ECE)", contact:"karthik.n@college.edu", status:"available" }
];

/* ---------------- anonymous grievances ---------------- */
Edu.grievances = [
  { id:"gr1", category:"Infrastructure", text:"Projector in room B-204 is not working for two weeks.", severity:"medium", status:"open", date: Edu.keyFromNow(-4) },
  { id:"gr2", category:"Academics", text:"Physics internal marks were uploaded very late.", severity:"low", status:"resolved", date: Edu.keyFromNow(-12) },
  { id:"gr3", category:"Hostel", text:"Hot water is unavailable in block C on weekends.", severity:"medium", status:"in_review", date: Edu.keyFromNow(-2) }
];

/* ---------------- digital document hub ---------------- */
Edu.documents = [
  { id:"dc1", name:"Semester 5 Marksheet", type:"Marksheet", status:"verified", issued: Edu.keyFromNow(-120), size:"220 KB" },
  { id:"dc2", name:"Bonafide Certificate", type:"Certificate", status:"verified", issued: Edu.keyFromNow(-60), size:"96 KB" },
  { id:"dc3", name:"NOC - Industrial Visit", type:"NOC", status:"pending", issued: Edu.keyFromNow(-3), size:"88 KB" },
  { id:"dc4", name:"Internship Certificate - Infosys", type:"Certificate", status:"verified", issued: Edu.keyFromNow(-30), size:"340 KB" },
  { id:"dc5", name:"Transfer Certificate (draft)", type:"TC", status:"requested", issued: Edu.keyFromNow(0), size:"—" }
];

/* ---------------- official documents for the assistant ---------------- */
Edu.collegeDocs = [
  { id:"doc1", title:"Attendance Policy", category:"Academics",
    text:"Minimum attendance is 75 percent per subject. Students below 75 percent are not eligible for semester exams unless medical leave is approved by the class teacher. Condonation up to 10 percent may be granted by the principal for valid reasons. Late arrivals count as late attendance." },
  { id:"doc2", title:"Exam Eligibility Rules", category:"Exams",
    text:"To appear for semester exams a student needs 75 percent attendance, no unpaid exam fees, internal marks of at least 40 percent, and a CGPA of at least 6.0. Students with active backlogs can still take exams for their current semester. Hall ticket is issued only after eligibility is cleared." },
  { id:"doc3", title:"Fee Payment & Refund Policy", category:"Fees",
    text:"Tuition fees are payable at the start of each semester. Exam fees must be paid before hall tickets are issued. Late payment attracts a fine of 100 rupees per week. Refunds are allowed within 14 days of payment for withdrawn courses; processing takes 10 working days." },
  { id:"doc4", title:"Scholarship Policy", category:"Scholarships",
    text:"Merit scholarships require a CGPA of 8.0 or higher and no active backlogs. SC/ST and OBC students can apply for government scholarships with family income below the prescribed limit. Applications open in July and January and must include income certificate, caste certificate and bank details." },
  { id:"doc5", title:"Library Rules", category:"Library",
    text:"Students may borrow 4 books for 14 days. Late returns attract 2 rupees per day per book. Reference books and journals are for in-library use only. Digital notes can be accessed from the Notes section of the portal. Lost books must be replaced or paid for at current price." },
  { id:"doc6", title:"Hostel Rules", category:"Hostel",
    text:"Hostel entry closes at 9:30 PM. Visitors are allowed only in the visitor area until 8 PM. Leave must be requested through the warden 24 hours in advance. Ragging or substance abuse leads to immediate disciplinary action." },
  { id:"doc7", title:"Placement & Internship Policy", category:"Placement",
    text:"Students with a CGPA of at least 6.5 and no active backlogs are eligible for campus placements. One offer is allowed per student; accepting a second offer requires approval from the placement cell. Internship certificates must be submitted to the department within 30 days of completion." },
  { id:"doc8", title:"Anti-Ragging Policy", category:"Welfare",
    text:"Ragging is strictly prohibited on campus and in hostels. Complaints can be raised anonymously through the Grievance section or the anti-ragging helpline. Disciplinary action includes suspension, and criminal complaints may be filed with the police." },
  { id:"doc9", title:"CGPA & Grading System", category:"Academics",
    text:"Grades are awarded on a 10 point scale: A+ is 10, A is 9, B+ is 8, B is 7, C+ is 6, C is 5, and F is a fail. SGPA is the semester average; CGPA is the cumulative average across semesters. To graduate you need a CGPA of 5.0 and zero active backlogs. Honors require a CGPA of 9.0." },
  { id:"doc10", title:"Academic Calendar 2026", category:"Academics",
    text:"Even semester starts in January, midterms are in March, and finals in May. Odd semester starts in July, midterms in September, and finals in November. Holidays are published in the Holiday List section. Results are announced 30 days after finals." }
];

/* ---------------- weekly class timetable ----------------
 * day: 0 = Sunday ... 6 = Saturday (matches Date.getDay()).
 * Used by the dashboard "next class" card and the attendance planner. */
Edu.timetable = [
  { day:1, start:"09:00", end:"10:00", subject:"Mathematics", room:"A-201", kind:"Lecture" },
  { day:1, start:"10:00", end:"11:00", subject:"Physics", room:"A-105", kind:"Lecture" },
  { day:1, start:"11:00", end:"12:00", subject:"Chemistry", room:"B-110", kind:"Lecture" },
  { day:1, start:"14:00", end:"16:00", subject:"Computer Science", room:"C-301", kind:"Lab" },
  { day:2, start:"09:00", end:"10:00", subject:"English", room:"A-202", kind:"Lecture" },
  { day:2, start:"10:00", end:"11:00", subject:"Mathematics", room:"A-201", kind:"Lecture" },
  { day:2, start:"14:00", end:"16:00", subject:"Physics", room:"A-106", kind:"Lab" },
  { day:3, start:"09:00", end:"10:00", subject:"History", room:"B-201", kind:"Lecture" },
  { day:3, start:"10:00", end:"11:00", subject:"Computer Science", room:"C-301", kind:"Lecture" },
  { day:3, start:"11:00", end:"12:00", subject:"Mathematics", room:"A-201", kind:"Tutorial" },
  { day:4, start:"09:00", end:"10:00", subject:"Physics", room:"A-105", kind:"Lecture" },
  { day:4, start:"10:00", end:"11:00", subject:"Chemistry", room:"B-110", kind:"Lecture" },
  { day:4, start:"14:00", end:"16:00", subject:"English", room:"A-202", kind:"Tutorial" },
  { day:5, start:"09:00", end:"10:00", subject:"Mathematics", room:"A-201", kind:"Lecture" },
  { day:5, start:"10:00", end:"11:00", subject:"History", room:"B-201", kind:"Lecture" },
  { day:5, start:"11:00", end:"12:00", subject: "Computer Science", room:"C-301", kind:"Tutorial" },
  { day:5, start:"14:00", end:"16:00", subject:"Chemistry", room:"B-111", kind:"Lab" }
];

/* Next class strictly after `now` within the next 7 days. */
Edu.nextClass = function(now){
  const n = now || new Date();
  const entries = (Edu.timetable || []).slice().sort(function(a,b){ return (a.day*1440 + toMin(a.start)) - (b.day*1440 + toMin(b.start)); });
  if(!entries.length) return null;
  const nowMin = n.getHours()*60 + n.getMinutes();
  for(let offset=0; offset<8; offset++){
    const day = (n.getDay() + offset) % 7;
    const date = new Date(n.getFullYear(), n.getMonth(), n.getDate() + offset);
    const forDay = entries.filter(function(e){ return e.day === day; });
    for(const e of forDay){
      const start = toMin(e.start);
      if(offset === 0 && start <= nowMin) continue;
      return Object.assign({}, e, { date: Edu.dateKey(date), startMin: start, endMin: toMin(e.end) });
    }
  }
  return null;
};
function toMin(hhmm){ const p = String(hhmm).split(":"); return Number(p[0])*60 + Number(p[1] || 0); }
Edu.toMin = toMin;
Edu.fmtMin = function(total){
  const h = Math.floor(total/60), m = total % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ":" + String(m).padStart(2, "0") + " " + ampm;
};

/* Every timetable class between two dates (inclusive), used by the planner. */
Edu.classesBetween = function(fromKey, toKey){
  const out = [];
  const start = Edu.dateFromKey(fromKey), end = Edu.dateFromKey(toKey);
  if(!start || !end) return out;
  for(let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)){
    const day = d.getDay();
    const dk = Edu.dateKey(d);
    (Edu.timetable || []).filter(function(e){ return e.day === day; }).forEach(function(e){
      out.push(Object.assign({}, e, { date: dk }));
    });
  }
  return out;
};

/* Attendance planner: how many upcoming classes can be missed and how many
 * must be attended to reach the threshold. Pure - never changes records. */
Edu.attendancePlan = function(subject, threshold, upcoming){
  const s = Edu.subjectStats(subject);
  const min = threshold || 75;
  const up = Math.max(0, upcoming || 0);
  // can miss: largest k such that attended/(held + (up - k)) >= min%  (absent the rest).
  // Missing more classes lowers the held count, so the rate rises with k: search from the top.
  let canMiss = 0;
  for(let k = up; k >= 0; k--){
    const heldAfter = s.held + (up - k);
    const rate = heldAfter > 0 ? Math.round(100 * s.attended / heldAfter) : 100;
    if(rate >= min){ canMiss = k; break; }
  }
  // must attend: smallest a such that (attended + a)/(held + up) >= min%
  let mustAttend = 0;
  for(let a = 0; a <= up; a++){
    const rate = (s.held + up) > 0 ? Math.round(100 * (s.attended + a) / (s.held + up)) : 100;
    if(rate >= min){ mustAttend = a; break; }
    mustAttend = a + 1;
  }
  return {
    subject: subject, threshold: min,
    recorded: s,
    upcoming: up,
    canMiss: canMiss,
    mustAttend: Math.min(mustAttend, up),
    reachable: Math.round(100 * (s.attended + up) / (s.held + up || 1)) >= min
  };
};

/* ---------------- faculty appointments ---------------- */
Edu.slots = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];
Edu.appointments = [
  { id:"apt1", faculty:"Dr. Priya Nair", subject:"Mathematics", date: Edu.keyFromNow(2), slot:"10:00 AM", purpose:"Academic advising", mode:"In person", requester:"Parents of Vignesh V", status:"confirmed" },
  { id:"apt2", faculty:"Prof. Anil Kumar", subject:"Computer Science", date: Edu.keyFromNow(5), slot:"03:00 PM", purpose:"Project guidance", mode:"Online", requester:"Parents of Vignesh V", status:"pending" }
];

/* ---------------- lost & found ---------------- */
Edu.lostfound = [
  { id:"lf1", type:"Lost", item:"Black Bluetooth Earphones", desc:"Boat earphones in a black case, left in the library.", place:"Library · 2nd floor", date: Edu.keyFromNow(-2), contact:"vignesh.v@college.edu", status:"open" },
  { id:"lf2", type:"Found", item:"Student ID Card", desc:"ID card found near the canteen counter.", place:"Canteen", date: Edu.keyFromNow(-1), contact:"canteen@college.edu", status:"open" },
  { id:"lf3", type:"Found", item:"Scientific Calculator", desc:"Casio fx-991 with a name sticker starting with 'R'.", place:"Room B-204", date: Edu.keyFromNow(-4), contact:"sneha.k@college.edu", status:"claimed" }
];

/* ---------------- emergency assistance ---------------- */
Edu.emergencyContacts = [
  { id:"ec1", label:"Campus Security", number:"+91 80 2216 8100", hint:"Main gate control room · 24×7", type:"college" },
  { id:"ec2", label:"Campus Medical Room", number:"+91 80 2216 8111", hint:"Ground floor, Admin block", type:"college" },
  { id:"ec3", label:"Ambulance", number:"108", hint:"National emergency ambulance", type:"national" },
  { id:"ec4", label:"Police", number:"100", hint:"National police helpline", type:"national" },
  { id:"ec5", label:"Fire & Rescue", number:"101", hint:"National fire helpline", type:"national" },
  { id:"ec6", label:"Women's Helpline", number:"1091", hint:"24×7 women's safety", type:"national" },
  { id:"ec7", label:"Anti-Ragging Helpline", number:"1800 180 5522", hint:"UGC national helpline", type:"national" },
  { id:"ec8", label:"Hostel Warden", number:"+91 98450 12345", hint:"Boys hostel · Block C", type:"college" }
];

Edu.emergencyReports = [];

/* ---------------- automatic academic sync ---------------- */
/* status: sample | connected | stale | failed. These sources are sample data
 * in this build; a real deployment records the last successful import. */
Edu.syncSources = [
  { id:"sy1", name:"College Email", detail:"registrar@college.edu", connected:true, items:3, status:"sample", lastImport:null },
  { id:"sy2", name:"Notice Board PDFs", detail:"Notices shared by departments", connected:true, items:2, status:"sample", lastImport:null },
  { id:"sy3", name:"Student Portal", detail:"Authorized portal integration", connected:false, items:1, status:"failed", lastImport:null, failure:"Portal login expired - reconnect with the college credentials." }
];

Edu.syncInbox = [
  { id:"si1", source:"College Email", title:"Midterm timetable released",
    text:"Dear students, the semester 6 midterm examinations begin soon. Physics exam on 2026-12-19. Chemistry exam on 2026-12-20. Hall tickets will be issued after exam fee clearance.",
    received: Edu.keyFromNow(-1), processed:false },
  { id:"si2", source:"Notice Board PDFs", title:"Assignment deadline extension",
    text:"The Data Structures final project proposal deadline has been extended. New due date: 2026-12-15. Submit the PDF on the portal.",
    received: Edu.keyFromNow(-1), processed:false },
  { id:"si3", source:"Student Portal", title:"Proctorship duty change",
    text:"Proctorship duty on 2026-12-10 has been moved to Room A-201 at 09:30 AM. Report 20 minutes early.",
    received: Edu.keyFromNow(0), processed:false },
  { id:"si4", source:"College Email", title:"Fee reminder",
    text:"The exam fee must be paid before 2026-12-12 to receive the hall ticket.",
    received: Edu.keyFromNow(0), processed:false }
];

Edu.syncLog = [];
Edu.lastSync = null;

/* ---------------- syllabus progress ---------------- */
Edu.syllabus = Edu.SUBJECTS.map(function(sub, i){
  const units = ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5"];
  return {
    subject: sub,
    units: units.map(function(u, j){
      return { name: u + " · " + ["Foundations", "Core Concepts", "Applications", "Advanced Topics", "Revision"][j], done: (i + j) % 3 !== 2 };
    })
  };
});

/* ---------------- internal marks ----------------
 * Each component carries a weight (the five weights sum to 100) and a status:
 *   published - counts normally
 *   pending   - not published yet; the subject total is provisional
 *   absent    - attempted, 0 marks (not excused)
 *   exempt    - excluded from earned AND total weight; the % is re-normalised
 *   zero      - a real 0 that counts
 * Edu.internalTotal() is the single calculation behind the screen. */
Edu.INTERNAL_RULES = {
  weights: "Each component contributes at most its weight; the weights of one subject sum to 100.",
  formula: "contribution = (score ÷ max) × weight · percentage = Σ contributions ÷ (100 − exempt weight) × 100",
  statuses: {
    published: "Counts normally.",
    pending: "Not published yet. The total stays provisional and is shown against the weight received so far.",
    absent: "Counts as attempted with 0 marks (not excused).",
    exempt: "Excluded from earned and total weight; the percentage is re-normalised.",
    zero: "A real 0 that counts as a scored component."
  },
  rounding: "Each contribution is rounded half-up to 2 decimals, the sum to 2 decimals, and the percentage to 2 decimals."
};

Edu.round2 = function(n){
  const v = Number(n) || 0;
  return Math.round((v + Number.EPSILON) * 100) / 100;
};

Edu.internalTotal = function(comps){
  const list = comps || [];
  let earned = 0, countedWeight = 0, exemptWeight = 0, pendingWeight = 0;
  const pendingNames = [];
  const lines = list.map(function(c){
    const weight = Number(c.weight) || 0;
    const base = { id: c.id, name: c.name, max: c.max, weight: weight, status: c.status || "published", score: c.score, source: c.source, publishedAt: c.publishedAt, history: c.history || [] };
    if(c.status === "exempt"){
      exemptWeight += weight;
      return Object.assign(base, { kind: "exempt", contribution: null, effectiveScore: null });
    }
    if(c.status === "pending" || c.score == null){
      pendingWeight += weight;
      pendingNames.push(c.name);
      return Object.assign(base, { kind: "pending", contribution: null, effectiveScore: null });
    }
    const effective = c.status === "absent" ? 0 : (Number(c.score) || 0);
    const contribution = Edu.round2((effective / (Number(c.max) || 1)) * weight);
    earned += contribution;
    countedWeight += weight;
    return Object.assign(base, { kind: c.status || "published", effectiveScore: effective, contribution: contribution });
  });
  const availableWeight = 100 - exemptWeight;
  const percentage = availableWeight > 0 ? Edu.round2((earned / availableWeight) * 100) : 0;
  const receivedPercentage = countedWeight > 0 ? Edu.round2((earned / countedWeight) * 100) : 0;
  return {
    lines: lines,
    earned: Edu.round2(earned),
    countedWeight: countedWeight,
    pendingWeight: pendingWeight,
    pendingNames: pendingNames,
    exemptWeight: exemptWeight,
    availableWeight: availableWeight,
    percentage: percentage,        // published total, normalised for exemptions
    receivedPercentage: receivedPercentage, // against the weight received so far
    provisional: pendingWeight > 0
  };
};

Edu.internals = {};
Edu.SUBJECTS.forEach(function(sub, i){
  const ia1 = 14 + ((i * 3) % 6), ia2 = 13 + ((i * 2) % 7), ia3 = 15 + ((i * 4) % 5);
  const comp = function(id, name, score, max, weight, status){
    return {
      id: id, name: name, score: score, max: max, weight: weight,
      status: status || "published",
      source: "Internal marks sheet (exam office)",
      publishedAt: Edu.keyFromNow(-(6 + i)),
      history: [{ at: Edu.keyFromNow(-(6 + i)), note: "Published " + score + "/" + max, by: "Exam Office" }]
    };
  };
  const list = [
    comp("ia1", "IA-1", ia1, 20, 15),
    comp("ia2", "IA-2", ia2, 20, 15),
    comp("ia3", "IA-3", ia3, 20, 20),
    comp("asg", "Assignment", 8 + (i % 3), 10, 20),
    comp("lab", "Lab / Practical", 8 + (i % 2), 10, 30)
  ];
  // deliberate variety so every state is visible and testable
  if(sub === "Chemistry") list[2] = comp("ia3", "IA-3", null, 20, 20, "pending");
  if(sub === "English") list[4] = comp("lab", "Lab / Practical", null, 10, 30, "exempt");
  if(sub === "History") list[3] = comp("asg", "Assignment", 0, 10, 20, "absent");
  if(sub === "Physics") list[1] = comp("ia2", "IA-2", 0, 20, 15, "zero");
  Edu.internals[sub] = list;
});
Edu.internalAudit = [];

/* ---------------- exam seating ----------------
 * reporting / documents / updatedAt are published by the exam cell and are
 * shown together on the exam-day card. */
Edu.seating = [
  { id:"st1", exam:"Physics Midterm", subject:"Physics", date: Edu.keyFromNow(3), time:"09:30 AM – 12:30 PM",
    reporting:"09:00 AM", documents:["Hall ticket","College ID card","Calculator (non-programmable)"],
    updatedAt: Edu.keyFromNow(-2), updatedBy:"Exam Cell",
    rooms:[ { room:"B-204", block:"B", rows:6, seatsPerRow:8 }, { room:"B-205", block:"B", rows:6, seatsPerRow:8 } ] },
  { id:"st2", exam:"Chemistry Midterm", subject:"Chemistry", date: Edu.keyFromNow(4), time:"02:00 PM – 05:00 PM",
    reporting:"01:30 PM", documents:["Hall ticket","College ID card"],
    updatedAt: Edu.keyFromNow(-1), updatedBy:"Exam Cell",
    rooms:[ { room:"A-110", block:"A", rows:5, seatsPerRow:8 }, { room:"A-111", block:"A", rows:5, seatsPerRow:8 } ] },
  { id:"st3", exam:"Computer Science Midterm", subject:"Computer Science", date: Edu.keyFromNow(6), time:"09:30 AM – 12:30 PM",
    reporting:"09:00 AM", documents:["Hall ticket","College ID card"],
    updatedAt: Edu.keyFromNow(0), updatedBy:"Exam Cell",
    rooms:[ { room:"C-301", block:"C", rows:7, seatsPerRow:10 } ] }
];

/* ---------------- chat ---------------- */
Edu.chat = [];

Edu.applyMedicalLeave = function(cert){
  const from = cert.from;
  const to = cert.to;
  const subs = cert.subject === "All Subjects" ? Edu.SUBJECTS.slice() : [cert.subject];
  subs.forEach(function(sub){
    if(!Edu.att[sub]) Edu.att[sub] = {};
    let d = Edu.dateFromKey(from);
    const end = Edu.dateFromKey(to);
    while(d <= end){
      const dk = Edu.dateKey(d);
      const day = d.getDay();
      if(day !== 0 && day !== 6){
        const cur = Edu.att[sub][dk];
        if(cur !== "P") Edu.att[sub][dk] = "ML"; // sick days are excused unless already marked present
      }
      d.setDate(d.getDate()+1);
    }
  });
  Edu.save();
};

/* ---------------- persistence ---------------- */
const LS_KEY = "edupulse-state-v1";

Edu.save = function(){
  try{
    localStorage.setItem(LS_KEY, JSON.stringify({
      att: Edu.att, marks: Edu.marks, assignments: Edu.assignments, projects: Edu.projects,
      concerns: Edu.concerns, fees: Edu.fees, medicalCerts: Edu.medicalCerts,
      notes: Edu.notes, activityPoints: Edu.activityPoints, exams: Edu.exams,
      proctorship: Edu.proctorship, holidays: Edu.holidays, backlogs: Edu.backlogs,
      notifications: Edu.notifications, logins: Edu.logins,
      // Date of birth is used once to verify identity; it is never persisted.
      session: Edu.session ? Object.assign({}, Edu.session, { dob: null }) : null,
      resources: Edu.resources, developers: Edu.developers, books: Edu.books,
      grievances: Edu.grievances, documents: Edu.documents,
      appointments: Edu.appointments, lostfound: Edu.lostfound, emergencyReports: Edu.emergencyReports,
      syllabus: Edu.syllabus, syncInbox: Edu.syncInbox, syncLog: Edu.syncLog, lastSync: Edu.lastSync,
      offlineExam: Edu.offlineExam || null, notifPrefs: Edu.notifPrefs,
      demoScenario: Edu.demoScenario || null,
      internals: Edu.internals, internalAudit: Edu.internalAudit,
      userEmail: Edu.user.email, userPhone: Edu.user.phone,
      subject: Edu.state.subject, monthKey: monthKey(Edu.state.month), assignFilter: Edu.state.assignFilter,
      concernFilter: Edu.state.concernFilter, certFilter: Edu.state.certFilter, feesFilter: Edu.state.feesFilter,
      notesSubject: Edu.state.notesSubject,
      papersSubject: Edu.state.papersSubject,
      marketFilter: Edu.state.marketFilter
    }));
  }catch(e){
    console.warn("[EduPulse] localStorage save failed:", e.message);
  }
};

Edu.hadSavedState = false;

Edu.load = function(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(raw){
      Edu.hadSavedState = true;
      const s = JSON.parse(raw);
      if(s.att) Edu.att = s.att;
      if(s.marks) Edu.marks = s.marks;
      if(s.assignments) Edu.assignments = s.assignments;
      if(s.projects) Edu.projects = s.projects;
      if(s.concerns) Edu.concerns = s.concerns;
      if(s.fees) Edu.fees = s.fees;
      if(s.medicalCerts) Edu.medicalCerts = s.medicalCerts;
      if(s.notes) Edu.notes = s.notes;
      if(s.activityPoints) Edu.activityPoints = s.activityPoints;
      if(s.exams) Edu.exams = s.exams;
      if(s.proctorship) Edu.proctorship = s.proctorship;
      if(s.holidays) Edu.holidays = s.holidays;
      if(s.backlogs) Edu.backlogs = s.backlogs;
      if(s.notifications) Edu.notifications = s.notifications;
      if(s.logins) Edu.logins = s.logins;
      if(s.session) Edu.session = s.session;
      if(s.resources) Edu.resources = s.resources;
      if(s.developers) Edu.developers = s.developers;
      if(s.books) Edu.books = s.books;
      if(s.grievances) Edu.grievances = s.grievances;
      if(s.documents) Edu.documents = s.documents;
      if(s.appointments) Edu.appointments = s.appointments;
      if(s.lostfound) Edu.lostfound = s.lostfound;
      if(s.emergencyReports) Edu.emergencyReports = s.emergencyReports;
      if(s.syllabus) Edu.syllabus = s.syllabus;
      if(s.syncInbox) Edu.syncInbox = s.syncInbox;
      if(s.syncLog) Edu.syncLog = s.syncLog;
      if(s.lastSync) Edu.lastSync = s.lastSync;
      if(s.offlineExam) Edu.offlineExam = s.offlineExam;
      if(s.notifPrefs) Edu.notifPrefs = s.notifPrefs;
      if(s.demoScenario) Edu.demoScenario = s.demoScenario;
      if(s.internals) Edu.internals = s.internals;
      if(s.internalAudit) Edu.internalAudit = s.internalAudit;
      if(s.userEmail) Edu.user.email = s.userEmail;
      if(s.userPhone) Edu.user.phone = s.userPhone;
      if(s.notesSubject) Edu.state.notesSubject = s.notesSubject;
      if(s.papersSubject) Edu.state.papersSubject = s.papersSubject;
      if(s.marketFilter) Edu.state.marketFilter = s.marketFilter;
      if(s.subject) Edu.state.subject = s.subject;
      if(s.assignFilter) Edu.state.assignFilter = s.assignFilter;
      if(s.concernFilter) Edu.state.concernFilter = s.concernFilter;
      if(s.certFilter) Edu.state.certFilter = s.certFilter;
      if(s.feesFilter) Edu.state.feesFilter = s.feesFilter;
      if(s.monthKey){ const p = s.monthKey.split("-").map(Number); Edu.state.month = new Date(p[0], p[1]-1, 1); }
    }
  }catch(e){
    console.warn("[EduPulse] localStorage load failed:", e.message);
  }
};
Edu.load();
Edu.save();
