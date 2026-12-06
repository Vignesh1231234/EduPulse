/* Writes the OpenAPI document served by /api/openapi.json to api/openapi.json.
 *
 * Usage: node scripts/export-openapi.js
 * Run this after editing src/lib/openapi.js; test/openapi.test.mjs fails when
 * the committed file is out of date. */

"use strict";

const fs = require("fs");
const path = require("path");
const { spec } = require("../src/lib/openapi");

const out = path.join(__dirname, "..", "openapi.json");
fs.writeFileSync(out, JSON.stringify(spec, null, 2) + "\n");
console.log("Wrote " + out + " (" + Object.keys(spec.paths).length + " paths)");
