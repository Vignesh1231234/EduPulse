import { describe, it, expect } from "vitest";
import authFn from "../src/functions/auth.js";
import { verifyToken } from "../src/lib/auth.js";

const context = { log() {}, warn() {}, error() {} };

function req(body) {
  return { method: "POST", headers: {}, params: {}, query: new URLSearchParams(), json: async () => body };
}

async function call(fn, body) {
  const response = await fn(req(body), context);
  return { status: response.status, body: JSON.parse(response.body) };
}

describe("server-verified identity", () => {
  it("verifies USN + DOB on the server and returns the account role", async () => {
    const res = await call(authFn.demoLogin, { usn: "1NH23CS294", dob: "2005-04-18" });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("student");
    expect(res.body.user.dob).toBeUndefined(); // never returned
    const claims = verifyToken(res.body.token);
    expect(claims.sub).toBe("1NH23CS294");
    expect(claims.role).toBe("student");
  });

  it("accepts DD-MM-YYYY and DD/MM/YYYY", async () => {
    expect((await call(authFn.demoLogin, { usn: "1NH23CS294", dob: "18-04-2005" })).status).toBe(200);
    expect((await call(authFn.demoLogin, { usn: "1NH23CS294", dob: "18/04/2005" })).status).toBe(200);
  });

  it("IGNORES a client-selected role: the server decides", async () => {
    const res = await call(authFn.demoLogin, { usn: "1NH23CS294", dob: "2005-04-18", role: "faculty" });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("student");
    expect(verifyToken(res.body.token).role).toBe("student");
  });

  it("returns the faculty role for a faculty account", async () => {
    const res = await call(authFn.demoLogin, { usn: "FAC001", dob: "1986-06-12" });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("faculty");
    expect(verifyToken(res.body.token).role).toBe("faculty");
  });

  it("rejects a wrong DOB or unknown USN", async () => {
    expect((await call(authFn.demoLogin, { usn: "1NH23CS294", dob: "2005-04-19" })).status).toBe(401);
    expect((await call(authFn.demoLogin, { usn: "NOPE-000", dob: "2005-04-18" })).status).toBe(401);
    expect((await call(authFn.demoLogin, { usn: "1NH23CS294", dob: "not-a-date" })).status).toBe(401);
  });
});
