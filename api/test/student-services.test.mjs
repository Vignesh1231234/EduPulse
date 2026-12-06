import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const services = require("../src/functions/student-services.js");
const tables = require("../src/lib/tables.js");
const { signToken } = require("../src/lib/auth.js");

const context = { error() {} };
const student = "SBX-STU01";
const otherStudent = "1NH23CS294";
const booking = {
  subject: "Mathematics", date: "2099-02-28", slot: "10:00 AM",
  purpose: "Academic advising", mode: "Online"
};

async function call(handler, { method = "GET", usn = student, id, key, body } = {}) {
  const headers = new Headers();
  if (usn) headers.set("authorization", "Bearer " + signToken({ sub: usn }));
  if (key) headers.set("idempotency-key", key);
  const response = await handler({ method, headers, params: { id }, json: async () => body }, context);
  return { status: response.status, body: JSON.parse(response.body) };
}

afterEach(() => vi.restoreAllMocks());

describe("faculty appointments", () => {
  it("creates one booking for concurrent attempts and rejects a changed payload", async () => {
    const key = "concurrent-booking";
    const request = { method: "POST", key, body: { ...booking, requester: "Unverified name" } };
    const results = await Promise.all([call(services.appointments, request), call(services.appointments, request)]);
    expect(results.map((res) => res.status).sort()).toEqual([200, 201]);
    const record = results[0].body.appointment;
    expect(record).toEqual(results[1].body.appointment);
    expect(record.requester).toBe("Parents of Sandbox Student");
    const changed = await call(services.appointments, { ...request, body: { ...booking, slot: "11:00 AM" } });
    expect(changed.status).toBe(409);
    expect(changed.body.error.code).toBe("idempotency_conflict");
    const list = await call(services.appointments);
    expect(list.body.appointments.filter((item) => item.id === record.id)).toEqual([record]);
  });

  it("recovers a committed booking after a lost acknowledgement and keeps cancellation idempotent", async () => {
    const insert = tables.insertIfAbsent;
    vi.spyOn(tables, "insertIfAbsent").mockImplementationOnce(async (...args) => {
      await insert(...args);
      throw new Error("simulated storage acknowledgement loss");
    });
    const request = { method: "POST", key: "lost-booking-response", body: booking };
    expect((await call(services.appointments, request)).status).toBe(500);
    const retry = await call(services.appointments, request);
    expect(retry.status).toBe(200);
    const id = retry.body.appointment.id;
    const cancel = { method: "POST", id };
    expect((await call(services.appointments, { ...cancel, usn: otherStudent })).status).toBe(404);
    const first = await call(services.appointments, cancel);
    const second = await call(services.appointments, cancel);
    expect(first).toEqual(second);
    expect(first.body.appointment.status).toBe("cancelled");
    expect((await call(services.appointments, request)).body).toEqual(first.body);
  });

  it("rejects malformed dates and unauthenticated requests", async () => {
    expect((await call(services.appointments, { usn: null })).status).toBe(401);
    expect((await call(services.appointments, { usn: "FAC001" })).status).toBe(403);
    const invalid = await call(services.appointments, {
      method: "POST", key: "malformed-date", body: { ...booking, date: "2099-02-30" }
    });
    expect(invalid.status).toBe(400);
  });
});

describe("demo fee checkout", () => {
  it("issues one receipt for concurrent payments and isolates fees by account", async () => {
    const pay = { method: "POST", id: "f2", body: { method: "upi", amount: 1, usn: otherStudent } };
    const results = await Promise.all([
      call(services.demoFees, pay), call(services.demoFees, { ...pay, body: { method: "card" } })
    ]);
    expect(results.map((res) => res.status).sort()).toEqual([200, 201]);
    const fee = results[0].body.fee;
    expect(fee).toEqual(results[1].body.fee);
    expect(fee).toMatchObject({ id: "f2", amount: 2500, status: "paid", receipt: expect.stringMatching(/^DEMO-/) });
    expect((await call(services.demoFees)).body.fees.find((item) => item.id === "f2")).toEqual(fee);
    const otherFees = (await call(services.demoFees, { usn: otherStudent })).body.fees;
    expect(otherFees.find((item) => item.id === "f2")).toMatchObject({ status: "pending" });
  });

  it("returns the stored demo receipt after a lost acknowledgement", async () => {
    const insert = tables.insertIfAbsent;
    vi.spyOn(tables, "insertIfAbsent").mockImplementationOnce(async (...args) => {
      await insert(...args);
      throw new Error("simulated storage acknowledgement loss");
    });
    const pay = { method: "POST", id: "f3", body: { method: "upi" } };
    expect((await call(services.demoFees, pay)).status).toBe(500);
    const retry = await call(services.demoFees, { ...pay, body: { method: "card" } });
    expect(retry.status).toBe(200);
    expect(retry.body.fee).toMatchObject({ method: "upi", amount: 300, status: "paid" });
  });
});

