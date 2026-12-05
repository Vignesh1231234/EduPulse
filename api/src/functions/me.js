"use strict";

const { app } = require("@azure/functions");
const { json, handle } = require("../lib/http");
const { getData } = require("../lib/store");

const handler = handle(async function () {
  const data = await getData();
  return json({ user: data.user, subjects: data.subjects });
});

app.http("me", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "me",
  handler
});

module.exports = { handler };
