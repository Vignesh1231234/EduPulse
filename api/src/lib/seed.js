/* Seed data for the EduPulse API.
 * Ported from the frontend's js/data.js so the API returns exactly the demo
 * data the static site already shows. Phase 1 is read-only; Phase 2 replaces
 * these seeds with real writes to Table Storage. */

"use strict";

const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Computer Science",
  "English",
  "History"
];

function pad(n) {
  return String(n).padStart(2, "0");
}

function dateKey(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function addDays(d, n) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

/* Same deterministic helpers as the frontend, so both produce identical data. */
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h) || 1;
}

function rng(seed) {
  let s = hashStr(seed);
  return function next() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function buildSeed(now = new Date()) {
  const user = {
    id: "u1",
    name: "Vignesh V",
    roll: "CS-2024-087",
    cls: "Batch of 2026",
    branch: "Computer Science"
  };

  const attendance = {};
  SUBJECTS.forEach(function (subject) {
    attendance[subject] = {};
    for (let i = 60; i >= 0; i--) {
      const day = addDays(now, -i);
      const key = dateKey(day);
      const r = rng(subject + "#" + key)();
      attendance[subject][key] = r < 0.7 ? "P" : r < 0.83 ? "L" : "A";
    }
  });

  const marks = {
    Mathematics: {
      score: 82,
      max: 100,
      exams: [
        { name: "Midterm", score: 80, max: 100 },
        { name: "Final", score: 84, max: 100 }
      ]
    },
    Physics: {
      score: 74,
      max: 100,
      exams: [
        { name: "Midsem", score: 71, max: 100 },
        { name: "Lab", score: 76, max: 100 }
      ]
    },
    Chemistry: {
      score: 88,
      max: 100,
      exams: [
        { name: "Midterm", score: 85, max: 100 },
        { name: "Final", score: 91, max: 100 }
      ]
    },
    "Computer Science": {
      score: 91,
      max: 100,
      exams: [
        { name: "Midterm", score: 89, max: 100 },
        { name: "Final", score: 93, max: 100 }
      ]
    },
    English: {
      score: 68,
      max: 100,
      exams: [{ name: "Essay", score: 64, max: 100 }]
    },
    History: {
      score: 79,
      max: 100,
      exams: [{ name: "Module Quiz", score: 79, max: 100 }]
    }
  };

  const assignments = [
    {
      id: "a1",
      title: "Linear Algebra — Problem Set #5",
      subject: "Mathematics",
      due: dateKey(addDays(now, -2)),
      status: "pending",
      points: 20
    },
    {
      id: "a2",
      title: "Physics Lab Report: Simple Pendulum",
      subject: "Physics",
      due: dateKey(addDays(now, -6)),
      status: "graded",
      points: 30,
      grade: 27
    },
    {
      id: "a3",
      title: "Data Structures — Final Project Proposal",
      subject: "Computer Science",
      due: dateKey(addDays(now, 2)),
      status: "pending",
      points: 50
    },
    {
      id: "a4",
      title: "Chemistry — Reaction Mechanisms Worksheet",
      subject: "Chemistry",
      due: dateKey(addDays(now, 5)),
      status: "pending",
      points: 20
    },
    {
      id: "a5",
      title: "English — Victorian Novel Essay",
      subject: "English",
      due: dateKey(addDays(now, 8)),
      status: "pending",
      points: 40
    },
    {
      id: "a6",
      title: "History — Module 7 Quiz",
      subject: "History",
      due: dateKey(addDays(now, -9)),
      status: "submitted",
      points: 10
    }
  ];

  const projects = [
    {
      id: "p1",
      name: "AI Study Assistant",
      status: "active",
      progress: 65,
      desc: "An intelligent assistant that generates practice questions, quizzes and summaries from lecture notes using RAG.",
      tech: ["React", "Python", "ML"],
      deadline: dateKey(addDays(now, 30)),
      members: ["AS", "RV", "MK"],
      tasks: [
        { id: "t1", title: "Ingest lecture PDFs", done: true },
        { id: "t2", title: "Vector DB setup", done: true },
        { id: "t3", title: "Quiz generator model", done: false },
        { id: "t4", title: "Web UI", done: false }
      ]
    },
    {
      id: "p2",
      name: "Robotics Club Bot",
      status: "planning",
      progress: 20,
      desc: "Autonomous delivery bot for the campus lab with obstacle avoidance and line following modules.",
      tech: ["ROS", "C++", "Arduino"],
      deadline: dateKey(addDays(now, 45)),
      members: ["AS", "JK", "PW"],
      tasks: [
        { id: "t1", title: "Concept & design review", done: true },
        { id: "t2", title: "Chassis build", done: false }
      ]
    },
    {
      id: "p3",
      name: "Campus Event Website",
      status: "completed",
      progress: 100,
      desc: "Official website and ticketing for the annual TechFest — built and shipped in 3 weeks.",
      tech: ["Next.js", "Tailwind", "Vercel"],
      deadline: dateKey(addDays(now, -20)),
      members: ["AS", "RV", "MK", "JN"],
      tasks: [
        { id: "t1", title: "Design & branding", done: true },
        { id: "t2", title: "Pages & components", done: true },
        { id: "t3", title: "Launch & event day ops", done: true }
      ]
    }
  ];

  return { user, subjects: SUBJECTS, attendance, marks, assignments, projects, semesters: SEMESTERS };
}

/* Semester record used for the official CGPA/SGPA (10-point scale).
 * Same values as the frontend's js/data.js so both runtimes agree. */
const SEMESTERS = [
  { sem: 1, year: "1st Year", sgpa: 7.92, credits: 19, status: "cleared" },
  { sem: 2, year: "1st Year", sgpa: 8.18, credits: 19, status: "cleared" },
  { sem: 3, year: "2nd Year", sgpa: 8.06, credits: 19, status: "cleared" },
  { sem: 4, year: "2nd Year", sgpa: 8.43, credits: 19, status: "cleared" },
  { sem: 5, year: "3rd Year", sgpa: 8.61, credits: 20, status: "cleared" },
  { sem: 6, year: "3rd Year", sgpa: null, credits: 0, status: "in progress" },
  { sem: 7, year: "4th Year", sgpa: null, credits: 0, status: "upcoming" },
  { sem: 8, year: "4th Year", sgpa: null, credits: 0, status: "upcoming" }
];

const PROGRAMME_CREDITS = 120;

module.exports = { SUBJECTS, buildSeed, dateKey, addDays, SEMESTERS, PROGRAMME_CREDITS };
