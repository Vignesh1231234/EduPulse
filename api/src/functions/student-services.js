"use strict";

const { createHash, randomUUID } = require("node:crypto");
const { app } = require("@azure/functions");
const { json, fail, handle } = require("../lib/http");
const { headerValue } = require("../lib/auth");
const { requireAuth } = require("../lib/session");
const tables = require("../lib/tables");

const APPOINTMENTS = "EduAppointments";
const PAYMENTS = "EduDemoPayments";
const faculty = {
  Mathematics: "Dr. Priya Nair",
  Physics: "Prof. Rajesh Iyer",
  Chemistry: "Dr. Meera Kulkarni",
  "Computer Science": "Prof. Anil Kumar",
  English: "Ms. Sarah Thomas",
  History: "Dr. Vikram Rao"
};
const slots = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];
const purposes = ["Academic advising", "Project guidance", "Attendance / marks discussion", "Counselling", "Parent-teacher meeting"];
const modes = ["In person", "Online"];
const methods = ["upi", "card", "netbanking"];
const fees = [
  { id: "f1", title: "Tuition Fee (Semester 6)", amount: 45000, days: 10, category: "Tuition" },
  { id: "f2", title: "Exam Fee", amount: 2500, days: 5, category: "Exam" },
  { id: "f3", title: "ID Card Replacement", amount: 300, days: -2, category: "ID Card" },
  { id: "f4", title: "Library Fine", amount: 150, days: 7, category: "Library" },
  { id: "f5", title: "Lab Fee (Computer Science)", amount: 1800, days: -15, category: "Lab", sample: true }
];

function dateKey(offset = 0) {
  const indiaTime = Date.now() + 330 * 60000 + offset * 86400000;
  return new Date(indiaTime).toISOString().slice(0, 10);
}

function bookingView(row) {
  const { id, subject, faculty, date, slot, purpose, mode, requester, status } = row;
  return { id, subject, faculty, date, slot, purpose, mode, requester, status };
}

function feeView({ days, sample, ...fee }, payment) {
  return {
    ...fee, due: dateKey(days), status: payment || sample ? "paid" : "pending",
    ...(payment && { amount: Number(payment.amount), paidOn: payment.paidOn, receipt: payment.receipt, method: payment.method }),
    ...(sample && { paidOn: dateKey(-18), receipt: "RCPT-10021", sample: true })
  };
}

async function readBody(request) {
  try { return await request.json(); } catch (err) { return null; }
}

const appointments = handle(async function (request) {
  const { account, error } = requireAuth(request, ["student"]);
  if (error) return error;
  const partition = account.usn;
  if (request.method === "GET") {
    const rows = await tables.list(APPOINTMENTS, partition);
    return json({ appointments: rows.map(bookingView) });
  }

  const cancelId = request.params?.id;
  if (cancelId) {
    if (!/^apt-[a-f0-9]{64}$/.test(cancelId)) return fail(404, "not_found", "Booking not found.");
    const booking = await tables.get(APPOINTMENTS, partition, cancelId);
    if (!booking) return fail(404, "not_found", "Booking not found.");
    const updated = bookingView({ ...booking, status: "cancelled" });
    // Cancellation is the only update to an existing booking. Concurrent
    // cancellations write the same value and a booking replay only reads it.
    if (booking.status !== "cancelled") await tables.put(APPOINTMENTS, partition, cancelId, updated);
    return json({ appointment: updated });
  }

  const key = headerValue(request, "idempotency-key") || "";
  if (!/^[a-zA-Z0-9_-]{8,120}$/.test(key)) {
    return fail(400, "missing_idempotency_key", "Send a valid Idempotency-Key header.");
  }
  const body = await readBody(request);
  const { subject, date, slot, purpose, mode } = body || {};
  const parsedDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date) : null;
  if (typeof subject !== "string" || !Object.hasOwn(faculty, subject) ||
      !parsedDate || isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date ||
      !slots.includes(slot) || !purposes.includes(purpose) || !modes.includes(mode)) {
    return fail(400, "invalid_appointment", "Choose a faculty member, valid date, time slot, purpose and meeting mode.");
  }

  const id = "apt-" + createHash("sha256").update(JSON.stringify([partition, key])).digest("hex");
  let existing = await tables.get(APPOINTMENTS, partition, id);
  if (!existing) {
    if (date < dateKey()) return fail(400, "past_appointment", "Choose an upcoming date.");
    const booking = {
      id, subject, faculty: faculty[subject], date, slot, purpose, mode,
      requester: account.name ? "Parents of " + account.name : "Parent or guardian", status: "pending"
    };
    // The booking itself is the idempotency record. A lost response or
    // interrupted worker leaves no separate reservation to clean up.
    if (await tables.insertIfAbsent(APPOINTMENTS, partition, id, booking)) {
      return json({ appointment: booking }, 201);
    }
    existing = await tables.get(APPOINTMENTS, partition, id);
    if (!existing) return fail(503, "retry_booking", "Retry the same booking request.");
  }
  if (existing.subject !== subject || existing.date !== date || existing.slot !== slot ||
      existing.purpose !== purpose || existing.mode !== mode) {
    return fail(409, "idempotency_conflict", "This booking key is already linked to different details.");
  }
  return json({ appointment: bookingView(existing) });
});

const demoFees = handle(async function (request) {
  const { account, error } = requireAuth(request, ["student"]);
  if (error) return error;
  const partition = account.usn;
  if (request.method === "GET") {
    const payments = await tables.list(PAYMENTS, partition);
    const byFee = new Map(payments.map(function (row) { return [row.rowKey, row]; }));
    return json({ fees: fees.map(function (fee) { return feeView(fee, byFee.get(fee.id)); }) });
  }

  const fee = fees.find(function (item) { return item.id === request.params?.id; });
  if (!fee) return fail(404, "not_found", "Demo fee not found.");
  if (fee.sample) return json({ fee: feeView(fee) });
  const body = await readBody(request);
  if (!body || !methods.includes(body.method)) return fail(400, "invalid_method", "Choose a demo payment method.");

  // A fee is payable once per account, even across devices or different
  // payment methods. The receipt is the only write. No funds are moved.
  const payment = { method: body.method, amount: fee.amount, currency: "INR", paidOn: dateKey(), receipt: "DEMO-" + randomUUID() };
  if (await tables.insertIfAbsent(PAYMENTS, partition, fee.id, payment)) {
    return json({ fee: feeView(fee, payment) }, 201);
  }
  const existing = await tables.get(PAYMENTS, partition, fee.id);
  if (!existing) return fail(503, "retry_payment", "Retry the same demo fee payment.");
  return json({ fee: feeView(fee, existing) });
});

app.http("appointments", { methods: ["GET", "POST"], authLevel: "anonymous", route: "appointments", handler: appointments });
app.http("appointments-cancel", { methods: ["POST"], authLevel: "anonymous", route: "appointments/{id}/cancel", handler: appointments });
app.http("demo-fees", { methods: ["GET"], authLevel: "anonymous", route: "demo-fees", handler: demoFees });
app.http("demo-fees-pay", { methods: ["POST"], authLevel: "anonymous", route: "demo-fees/{id}/pay", handler: demoFees });

module.exports = { appointments, demoFees, APPOINTMENTS, PAYMENTS };

