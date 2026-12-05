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

Edu.user = {
  name: "Aarav Sharma",
  roll: "CS-2024-087",
  cls: "Batch of 2026",
  branch: "Computer Science"
};

Edu.state = {
  subject: "Mathematics",
  month: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selected: null,
  assignFilter: "all"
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

function subjectStats(sub){
  const map = Edu.att[sub] || {};
  let p=0,l=0,a=0,t=0;
  for(const dk in map){
    if(dk > todayKey()) continue;
    const st = map[dk];
    if(st!=="P" && st!=="L" && st!=="A") continue;
    t++;
    if(st==="P") p++; else if(st==="L") l++; else a++;
  }
  const rate = (t>0 && p+a>0) ? Math.round((100*p)/(p+a)) : 0;
  return { present:p, late:l, absent:a, total:t, rate: rate };
}
Edu.getSubjectStats = subjectStats;
Edu.subjectStats = subjectStats;

Edu.overallAttendance = function(){
  let p=0,l=0,a=0,t=0;
  Edu.SUBJECTS.forEach(sub=>{ const s = subjectStats(sub); p+=s.present; l+=s.late; a+=s.absent; t+=s.total; });
  const rate = (t>0 && p+a>0) ? Math.round((100*p)/(p+a)) : 0;
  return { present:p, late:l, absent:a, total:t, rate: rate };
};

Edu.attTrend = function(days){
  days = days || 30;
  const now = new Date();
  const out = [];
  for(let i=days-1;i>=0;i--){
    const d = addDays(now,-i);
    const dk = dateKey(d);
    let p=0,a=0;
    Edu.SUBJECTS.forEach(sub=>{ const st=(Edu.att[sub]||{})[dk]; if(st==="P") p++; else if(st==="A") a++; });
    out.push({ key:dk, label: fmtShort(d), value: (p+a)>0 ? Math.round((100*p)/(p+a)) : 0 });
  }
  return out;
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

Edu.subjectPercent = function(sub){
  const m = Edu.marks[sub];
  if(!m) return 0;
  const ts = (m.exams||[]).reduce(function(s,e){ return s+e.score; },0);
  const tm = (m.exams||[]).reduce(function(s,e){ return s+e.max; },0);
  return tm>0 ? Math.min(100, Math.round((100*ts)/tm)) : 0;
};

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
  { id:"a1", title:"Linear Algebra — Problem Set #5", subject:"Mathematics", due: Edu.keyFromNow(-2), status:"pending", points:20 },
  { id:"a2", title:"Physics Lab Report: Simple Pendulum", subject:"Physics", due: Edu.keyFromNow(-6), status:"graded", points:30, grade:27 },
  { id:"a3", title:"Data Structures — Final Project Proposal", subject:"Computer Science", due: Edu.keyFromNow(2), status:"pending", points:50 },
  { id:"a4", title:"Chemistry — Reaction Mechanisms Worksheet", subject:"Chemistry", due: Edu.keyFromNow(5), status:"pending", points:20 },
  { id:"a5", title:"English — Victorian Novel Essay", subject:"English", due: Edu.keyFromNow(8), status:"pending", points:40 },
  { id:"a6", title:"History — Module 7 Quiz", subject:"History", due: Edu.keyFromNow(-9), status:"submitted", points:10 }
];

Edu.effectiveStatus = function(a){ return (a.status==="pending" && a.due < Edu.todayKey()) ? "overdue" : a.status; };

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

/* ---------------- persistence ---------------- */
const LS_KEY = "edupulse-state-v1";

Edu.save = function(){
  try{
    localStorage.setItem(LS_KEY, JSON.stringify({
      att: Edu.att, marks: Edu.marks, assignments: Edu.assignments, projects: Edu.projects,
      subject: Edu.state.subject, monthKey: monthKey(Edu.state.month), assignFilter: Edu.state.assignFilter
    }));
  }catch(e){
    console.warn("[EduPulse] localStorage save failed:", e.message);
  }
};

Edu.load = function(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(raw){
      const s = JSON.parse(raw);
      if(s.att) Edu.att = s.att;
      if(s.marks) Edu.marks = s.marks;
      if(s.assignments) Edu.assignments = s.assignments;
      if(s.projects) Edu.projects = s.projects;
      if(s.subject) Edu.state.subject = s.subject;
      if(s.assignFilter) Edu.state.assignFilter = s.assignFilter;
      if(s.monthKey){ const p = s.monthKey.split("-").map(Number); Edu.state.month = new Date(p[0], p[1]-1, 1); }
    }
  }catch(e){
    console.warn("[EduPulse] localStorage load failed:", e.message);
  }
};
Edu.load();
Edu.save();
