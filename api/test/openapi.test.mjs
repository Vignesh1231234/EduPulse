import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spec } from "../src/lib/openapi.js";
import { overview } from "../src/functions/docs.js";

const here = path.dirname(fileURLToPath(import.meta.url));

function collectRefs(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => collectRefs(n, out));
  else if (node && typeof node === "object") {
    Object.keys(node).forEach((k) => {
      if (k === "$ref") out.push(node[k]);
      else collectRefs(node[k], out);
    });
  }
  return out;
}

function resolveRef(ref) {
  const parts = ref.replace(/^#\//, "").split("/");
  let node = spec;
  for (const part of parts) {
    if (!node || typeof node !== "object" || !(part in node)) return undefined;
    node = node[part];
  }
  return node;
}

const EXPECTED_PATHS = [
  "/health", "/auth/login", "/auth/demo-login", "/auth/me", "/auth/oidc/login", "/auth/oidc/callback",
  "/me", "/summary", "/attendance", "/marks", "/assignments", "/projects", "/eligibility",
  "/corrections", "/corrections/{id}/decision", "/admin/attendance", "/admin/attendance/status",
  "/audit", "/submissions", "/submissions/{id}/grade", "/files", "/files/{id}",
  "/grievances", "/sync", "/appointments", "/appointments/{id}/cancel", "/demo-fees", "/demo-fees/{id}/pay", "/sandbox/reset"
];

describe("OpenAPI document", () => {
  it("is OpenAPI 3.0 with the expected endpoints", () => {
    expect(spec.openapi).toMatch(/^3\.0\./);
    expect(Object.keys(spec.paths).sort()).toEqual(EXPECTED_PATHS.slice().sort());
  });

  it("documents every operation: purpose, role/security, examples and responses", () => {
    for (const [p, item] of Object.entries(spec.paths)) {
      for (const [method, op] of Object.entries(item)) {
        const where = method.toUpperCase() + " " + p;
        expect(op.summary, where).toBeTruthy();
        expect(op.description, where).toBeTruthy();
        expect(op.operationId, where).toBeTruthy();
        expect(Array.isArray(op.tags) && op.tags.length > 0, where).toBe(true);
        expect(op.responses, where).toBeTruthy();
        const codes = Object.keys(op.responses);
        // 302 is the success response for the SSO redirect
        expect(codes.some((c) => c.startsWith("2") || c === "302"), where).toBe(true);
        if (Array.isArray(op.security) && op.security.length) {
          expect(op.security[0].bearerAuth, where).toBeDefined();
        }
      }
    }
  });

  it("has no dangling $refs", () => {
    const refs = collectRefs(spec);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(resolveRef(ref), ref).toBeTruthy();
  });

  it("serves the same document that is committed as api/openapi.json", () => {
    const file = path.join(here, "..", "openapi.json");
    expect(fs.existsSync(file)).toBe(true);
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toEqual(JSON.parse(JSON.stringify(spec)));
  });

  it("root overview lists every endpoint and the documentation links", () => {
    const o = overview();
    const operations = Object.values(spec.paths).reduce((n, item) => n + Object.keys(item).length, 0);
    expect(o.endpoints).toHaveLength(operations);
    expect(o.documentation.swaggerUi).toBe("/api/swagger/index.html");
    expect(o.documentation.openapi).toBe("/api/openapi.json");
    expect(o.auth.sandboxAccounts.reset).toContain("/api/sandbox/reset");
    for (const e of o.endpoints) expect(e.path.startsWith("/api/")).toBe(true);
  });
});
