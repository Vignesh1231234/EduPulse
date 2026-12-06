/* Data access layer.
 *
 * Two modes, chosen automatically:
 *   - Table Storage when EDUPULSE_TABLE_CONNECTION is set and seeded
 *   - in-memory seed data otherwise (zero setup for local development)
 *
 * A short cache keeps the demo cheap; Phase 2 should replace it with proper
 * per-request queries once writes exist. */

"use strict";

const { TableClient } = require("@azure/data-tables");
const { SUBJECTS, buildSeed, SEMESTERS } = require("./seed");

const TABLES = {
  users: "EduUsers",
  attendance: "EduAttendance",
  marks: "EduMarks",
  assignments: "EduAssignments",
  projects: "EduProjects"
};

const CACHE_MS = 30 * 1000;

let cachedSeed = null;
let cachedTables = null;
let currentMode = "memory";

function seedData() {
  if (!cachedSeed) cachedSeed = buildSeed(new Date());
  return cachedSeed;
}

function connectionString() {
  return process.env.EDUPULSE_TABLE_CONNECTION || "";
}

async function listAll(client) {
  const rows = [];
  for await (const row of client.listEntities()) {
    rows.push(row);
  }
  return rows;
}

function safeJson(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch (err) {
    return fallback;
  }
}

async function loadFromTables(connection) {
  const users = await listAll(TableClient.fromConnectionString(connection, TABLES.users));
  if (users.length === 0) return null;
  const userRow = users[0];

  const attendance = {};
  SUBJECTS.forEach(function (subject) {
    attendance[subject] = {};
  });
  const attendanceRows = await listAll(TableClient.fromConnectionString(connection, TABLES.attendance));
  for (const row of attendanceRows) {
    if (!attendance[row.subject]) attendance[row.subject] = {};
    attendance[row.subject][row.date] = row.status;
  }

  const marks = {};
  const markRows = await listAll(TableClient.fromConnectionString(connection, TABLES.marks));
  for (const row of markRows) {
    marks[row.rowKey] = {
      score: Number(row.score) || 0,
      max: Number(row.max) || 100,
      exams: safeJson(row.exams, [])
    };
  }

  const assignmentRows = await listAll(TableClient.fromConnectionString(connection, TABLES.assignments));
  const assignments = assignmentRows.map(function (row) {
    const assignment = {
      id: row.rowKey,
      title: row.title,
      subject: row.subject,
      due: row.due,
      status: row.status,
      points: Number(row.points) || 0
    };
    if (row.grade !== undefined && row.grade !== null) {
      assignment.grade = Number(row.grade);
    }
    return assignment;
  });

  const projectRows = await listAll(TableClient.fromConnectionString(connection, TABLES.projects));
  const projects = projectRows.map(function (row) {
    return {
      id: row.rowKey,
      name: row.name,
      status: row.status,
      progress: Number(row.progress) || 0,
      desc: row.desc,
      tech: safeJson(row.tech, []),
      deadline: row.deadline,
      members: safeJson(row.members, []),
      tasks: safeJson(row.tasks, [])
    };
  });

  return {
    user: {
      id: userRow.rowKey,
      name: userRow.name,
      roll: userRow.roll,
      cls: userRow.cls,
      branch: userRow.branch
    },
    subjects: SUBJECTS,
    attendance,
    marks,
    assignments,
    projects,
    semesters: SEMESTERS
  };
}

async function getData() {
  const connection = connectionString();

  if (!connection) {
    currentMode = "memory";
    return seedData();
  }

  if (cachedTables && Date.now() - cachedTables.at < CACHE_MS) {
    currentMode = "table";
    return cachedTables.data;
  }

  try {
    const data = await loadFromTables(connection);
    if (data) {
      currentMode = "table";
      cachedTables = { at: Date.now(), data };
      return data;
    }
    currentMode = "memory-empty-table";
  } catch (err) {
    console.warn("[edupulse-api] Table Storage unavailable, using seed data:", err.message);
    currentMode = "memory-fallback";
  }

  return seedData();
}

function getMode() {
  return currentMode;
}

/* Drop the short-lived cache after a sandbox reset so the next request
 * re-reads Table Storage instead of returning stale academic data. */
function clearCache() {
  cachedTables = null;
}

module.exports = { TABLES, getData, getMode, clearCache };
