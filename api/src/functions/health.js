"use strict";

const { app } = require("@azure/functions");
const { json } = require("../lib/http");
const { getData, getMode } = require("../lib/store");

const handler = async function () {
  await getData(); // resolve the active data mode before reporting it
  return json({
    status: "ok",
    dataMode: getMode(),
    time: new Date().toISOString(),
    docs: "/api",
    openapi: "/api/openapi.json"
  });
};

app.http("health", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "health",
  handler
});

module.exports = { handler };
