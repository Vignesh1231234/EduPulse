/* Populates the EduPulse tables in Azure Table Storage.
 *
 * Usage:
 *   1. Put the storage connection string in local.settings.json as
 *      EDUPULSE_TABLE_CONNECTION (or set it in the environment).
 *   2. npm run seed
 *
 * The script is idempotent: it upserts every row, so it can be re-run. */

"use strict";

const fs = require("fs");
const path = require("path");
const { TableClient } = require("@azure/data-tables");
const { buildSeed } = require("../src/lib/seed");
const { TABLES } = require("../src/lib/store");

function loadLocalSettings() {
  const file = path.join(__dirname, "..", "local.settings.json");
  if (!fs.existsSync(file)) return;
  const config = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const [key, value] of Object.entries(config.Values || {})) {
    if (value && !process.env[key]) process.env[key] = value;
  }
}

function chunk(items, size) {
  const groups = [];
  for (let i = 0; i < items.length; i += size) {
    groups.push(items.slice(i, i + size));
  }
  return groups;
}

async function ensureTable(client) {
  try {
    await client.createTable();
  } catch (err) {
    if (err.statusCode !== 409) throw err;
  }
}

async function upsertAll(client, entities) {
  for (const group of chunk(entities, 50)) {
    await Promise.all(
      group.map(function (entity) {
        return client.upsertEntity(entity, "Replace");
      })
    );
  }
}

async function main() {
  loadLocalSettings();

  const connection =
    process.env.EDUPULSE_TABLE_CONNECTION || process.env.AzureWebJobsStorage;
  if (!connection) {
    console.error(
      "Missing connection string. Set EDUPULSE_TABLE_CONNECTION in local.settings.json."
    );
    process.exit(1);
  }

  const data = buildSeed(new Date());
  const userId = data.user.id;

  const users = TableClient.fromConnectionString(connection, TABLES.users);
  const attendance = TableClient.fromConnectionString(connection, TABLES.attendance);
  const marks = TableClient.fromConnectionString(connection, TABLES.marks);
  const assignments = TableClient.fromConnectionString(connection, TABLES.assignments);
  const projects = TableClient.fromConnectionString(connection, TABLES.projects);

  await Promise.all([
    ensureTable(users),
    ensureTable(attendance),
    ensureTable(marks),
    ensureTable(assignments),
    ensureTable(projects)
  ]);

  await upsertAll(users, [
    {
      partitionKey: userId,
      rowKey: userId,
      name: data.user.name,
      roll: data.user.roll,
      cls: data.user.cls,
      branch: data.user.branch
    }
  ]);

  const attendanceRows = [];
  for (const subject of data.subjects) {
    for (const [date, status] of Object.entries(data.attendance[subject])) {
      attendanceRows.push({
        partitionKey: userId,
        rowKey: subject + "|" + date,
        subject,
        date,
        status
      });
    }
  }
  await upsertAll(attendance, attendanceRows);

  const markRows = data.subjects.map(function (subject) {
    const mark = data.marks[subject];
    return {
      partitionKey: userId,
      rowKey: subject,
      score: mark.score,
      max: mark.max,
      exams: JSON.stringify(mark.exams || [])
    };
  });
  await upsertAll(marks, markRows);

  const assignmentRows = data.assignments.map(function (assignment) {
    const row = {
      partitionKey: userId,
      rowKey: assignment.id,
      title: assignment.title,
      subject: assignment.subject,
      due: assignment.due,
      status: assignment.status,
      points: assignment.points
    };
    if (assignment.grade !== undefined) row.grade = assignment.grade;
    return row;
  });
  await upsertAll(assignments, assignmentRows);

  const projectRows = data.projects.map(function (project) {
    return {
      partitionKey: userId,
      rowKey: project.id,
      name: project.name,
      status: project.status,
      progress: project.progress,
      desc: project.desc,
      tech: JSON.stringify(project.tech || []),
      deadline: project.deadline,
      members: JSON.stringify(project.members || []),
      tasks: JSON.stringify(project.tasks || [])
    };
  });
  await upsertAll(projects, projectRows);

  console.log("Seed complete:");
  console.log("  users        " + 1);
  console.log("  attendance   " + attendanceRows.length);
  console.log("  marks        " + markRows.length);
  console.log("  assignments  " + assignmentRows.length);
  console.log("  projects     " + projectRows.length);
}

main().catch(function (err) {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
