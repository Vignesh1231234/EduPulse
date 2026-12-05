"use strict";

const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const records = require("../lib/records");

const handler = handle(async function (request) {
  const method = String(request.method || "GET").toUpperCase();

  if (method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch (err) {
      return fail(400, "invalid_json", "The body must be JSON.");
    }
    const fileName = String((body && body.fileName) || "").trim();
    const title = String((body && body.title) || "").trim();
    if (!/\.pdf$/i.test(fileName)) return fail(400, "invalid_file", "Only PDF files are accepted.");
    if (!title) return fail(400, "invalid_title", "The assignment title is required.");

    const item = await records.add("submissions", {
      id: "sb" + Date.now(),
      assignmentId: String((body && body.assignmentId) || "").slice(0, 40),
      title: title.slice(0, 160),
      subject: String((body && body.subject) || "").slice(0, 60),
      usn: String((body && body.usn) || "").slice(0, 20),
      fileName: fileName.slice(0, 160),
      teacher: String((body && body.teacher) || "").slice(0, 80),
      status: "submitted"
    });
    return json({ submission: item }, 201);
  }

  const items = await records.list("submissions");
  return json({ submissions: items });
});

app.http("submissions", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  route: "submissions",
  handler
});

module.exports = { handler };
