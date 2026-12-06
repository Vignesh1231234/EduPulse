/* OpenAPI 3.0 description of the EduPulse API.
 *
 * This module is the single source of truth: /api/openapi.json serves it,
 * /api/swagger/index.html renders it, and scripts/export-openapi.js writes the
 * reviewed copy to api/openapi.json. */

"use strict";

const attendanceExample = {
  present: 258, late: 45, absent: 63, medical: 0, cancelled: 0,
  total: 366, attended: 303, held: 366, rate: 83
};

const academicsExample = {
  cgpa: 8.24, sgpa: 8.61, creditsEarned: 96, creditsTotal: 120, scale: "10-point"
};

const errorSchema = {
  type: "object",
  required: ["error"],
  properties: {
    error: {
      type: "object",
      required: ["code", "message"],
      properties: {
        code: { type: "string", example: "unauthorized" },
        message: { type: "string", example: "Sign in required." }
      }
    }
  }
};

function errorExample(code, message) {
  return { error: { code: code, message: message } };
}

const commonResponses = {
  BadRequest: {
    description: "Validation failed (invalid subject, month, JSON body, file type, ...).",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("invalid_subject", "Unknown subject: Astrology") } }
  },
  Unauthorized: {
    description: "Missing, expired or invalid bearer token.",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("unauthorized", "Sign in required.") } }
  },
  Forbidden: {
    description: "Signed in, but the role or scope does not allow this action.",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("forbidden", "You do not have access to this action.") } }
  },
  NotFound: {
    description: "The referenced record does not exist (or is not visible to you).",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("not_found", "Submission not found.") } }
  },
  Conflict: {
    description: "The same Idempotency-Key is already being processed.",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("in_progress", "This request is already being processed.") } }
  },
  TooLarge: {
    description: "Uploaded file is larger than 5 MB.",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("file_too_large", "File must be 5 MB or smaller.") } }
  }
};

function jsonResponse(description, schema, example) {
  const content = { "application/json": { schema: schema } };
  if (example !== undefined) content["application/json"].example = example;
  return { description: description, content: content };
}

const idempotencyParam = {
  name: "Idempotency-Key",
  in: "header",
  required: true,
  description: "Client-generated key (at least 8 characters). Retrying with the same key returns the first response and never creates a duplicate.",
  schema: { type: "string", minLength: 8, example: "submit-a1-1733390000000-x7k2" }
};

const studentServiceAuthErrors = {
  401: { $ref: "#/components/responses/Unauthorized" },
  403: { $ref: "#/components/responses/Forbidden" }
};
const serviceRecordId = { name: "id", in: "path", required: true, schema: { type: "string" } };
const appointmentResponse = { type: "object", properties: { appointment: { type: "object" } } };
const demoFeeResponse = { type: "object", properties: { fee: { type: "object" } } };

const paths = {
  "/health": {
    get: {
      tags: ["Service"],
      summary: "Liveness and data mode",
      description: "Public. Reports the service status, the active data mode (memory or Azure Table Storage) and the server time.",
      operationId: "getHealth",
      security: [],
      responses: {
        200: jsonResponse("Service is up.", { type: "object", properties: { status: { type: "string", example: "ok" }, dataMode: { type: "string", example: "table" }, time: { type: "string", format: "date-time" }, docs: { type: "string", example: "/api" } } }, { status: "ok", dataMode: "table", time: "2026-12-06T10:00:00.000Z", docs: "/api" })
      }
    }
  },

  "/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Sign in (demo / sandbox accounts)",
      description: "Public. Exchanges a USN and password for a signed bearer token (8h). Demo accounts: 1NH23CS294, FAC001, FAC002, STAFF01 with Demo@1234. Sandbox accounts: SBX-STU01, SBX-FAC01 with Sandbox@1234. Institution users sign in through /auth/oidc/login instead.",
      operationId: "login",
      security: [],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["usn", "password"], properties: { usn: { type: "string", example: "1NH23CS294" }, password: { type: "string", format: "password", example: "Demo@1234" } } } } } },
      responses: {
        200: jsonResponse("Signed in.", { type: "object", properties: { token: { type: "string" }, user: { $ref: "#/components/schemas/User" } } }, { token: "eyJzdWIiOiIxTkgyM0NTMjk0Ii....c2lnbmF0dXJl", user: { usn: "1NH23CS294", name: "Vignesh V", role: "student", demo: true, sandbox: false, program: "CSE", subjects: [] } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    }
  },

  "/auth/demo-login": {
    post: {
      tags: ["Auth"],
      summary: "Sign in with USN + date of birth (demo bridge)",
      description: "Public demo convenience for the static site's USN + DOB form. The SERVER verifies the date of birth and decides the role from the account record; any client-sent role is ignored. Production uses /auth/oidc/login instead. Demo DOBs: 1NH23CS294 2005-04-18, FAC001 1986-06-12, FAC002 1981-02-20, STAFF01 1979-11-05. Sandbox: SBX-STU01 2004-09-15, SBX-FAC01 1988-03-08.",
      operationId: "demoLogin",
      security: [],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["usn", "dob"], properties: { usn: { type: "string", example: "1NH23CS294" }, dob: { type: "string", description: "YYYY-MM-DD, DD-MM-YYYY or DD/MM/YYYY", example: "2005-04-18" } } } } }},
      responses: {
        200: jsonResponse("Verified by the server; the role comes from the account.", { type: "object", properties: { token: { type: "string" }, user: { $ref: "#/components/schemas/User" }, method: { type: "string", example: "demo-dob" } }, }, { token: "eyJzdWIiOiIxTkgyM0NTMjk0Ii....", user: { usn: "1NH23CS294", name: "Vignesh V", role: "student", demo: true, sandbox: false, program: "CSE", subjects: [] }, method: "demo-dob" }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    }
  },

  "/auth/me": {
    get: {
      tags: ["Auth"],
      summary: "Current account",
      description: "Returns the account behind the bearer token.",
      operationId: "authMe",
      security: [{ bearerAuth: [] }],
      responses: {
        200: jsonResponse("Current account.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } }),
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    }
  },

  "/auth/oidc/login": {
    get: {
      tags: ["Auth"],
      tags: ["Auth"],
      summary: "Start institution SSO (OIDC)",
      description: "Redirects to the institution's identity provider. Returns 503 sso_not_configured until EDUPULSE_OIDC_ISSUER, EDUPULSE_OIDC_CLIENT_ID, EDUPULSE_OIDC_CLIENT_SECRET and EDUPULSE_OIDC_REDIRECT_URI are configured.",
      operationId: "oidcLogin",
      security: [],
      responses: {
        302: { description: "Redirect to the identity provider." },
        503: { description: "SSO is not configured in this environment.", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: errorExample("sso_not_configured", "Institution SSO is not configured.") } } }
      }
    }
  },

  "/auth/oidc/callback": {
    get: {
      tags: ["Auth"],
      tags: ["Auth"],
      summary: "Finish institution SSO (OIDC)",
      description: "Exchanges the authorization code at the identity provider and issues the same bearer token format as /auth/login.",
      operationId: "oidcCallback",
      security: [],
      parameters: [{ name: "code", in: "query", required: true, schema: { type: "string" } }],
      responses: {
        200: jsonResponse("Signed in through the institution.", { type: "object", properties: { token: { type: "string" }, user: { $ref: "#/components/schemas/User" }, source: { type: "string", example: "oidc" } } }),
        400: { $ref: "#/components/responses/BadRequest" },
        502: { description: "The identity provider could not be reached or rejected the code." },
        503: { description: "SSO is not configured in this environment." }
      }
    }
  },

  "/me": {
    get: {
      tags: ["Academics"],
      summary: "Student profile, subjects, official CGPA/SGPA",
      description: "Public demo read. Returns the seeded student, subject list and the ONE official academic summary (10-point scale) used by every endpoint.",
      operationId: "getMe",
      security: [],
      responses: {
        200: jsonResponse("Profile and official academics.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" }, subjects: { type: "array", items: { type: "string" } }, academics: { $ref: "#/components/schemas/Academics" }, semesters: { type: "array", items: { $ref: "#/components/schemas/Semester" } } } }, { user: { id: "u1", name: "Vignesh V", roll: "CS-2024-087", cls: "Batch of 2026", branch: "Computer Science" }, subjects: ["Mathematics", "Physics", "Chemistry", "Computer Science", "English", "History"], academics: academicsExample, semesters: [{ sem: 5, year: "3rd Year", sgpa: 8.61, credits: 20, status: "cleared" }] })
      }
    }
  },

  "/summary": {
    get: {
      tags: ["Academics"],
      summary: "Dashboard summary",
      description: "Public demo read. Attendance aggregate, marks, pending/overdue assignments, active projects and the official CGPA/SGPA. Attendance uses the canonical policy.",
      operationId: "getSummary",
      security: [],
      responses: {
        200: jsonResponse("Dashboard summary.", { type: "object", properties: { user: { $ref: "#/components/schemas/User" }, attendance: { $ref: "#/components/schemas/AttendanceStats" }, marks: { type: "object" }, assignments: { type: "object" }, projects: { type: "object" }, trend: { type: "array", items: { type: "object" } }, academics: { $ref: "#/components/schemas/Academics" } } }, { attendance: attendanceExample, assignments: { pending: 4, overdue: 1 }, projects: { active: 1, avgProgress: 65 }, academics: academicsExample })
      }
    }
  },

  "/attendance": {
    get: {
      tags: ["Academics"],
      summary: "Attendance for one subject and month",
      description: "Public demo read. Day-by-day status plus per-subject and overall statistics under the canonical policy: Present + Late + approved Medical count as attended; Cancelled classes are excluded; rate = attended / (attended + absent).",
      operationId: "getAttendance",
      security: [],
      parameters: [
        { name: "subject", in: "query", schema: { type: "string", example: "Mathematics" } },
        { name: "month", in: "query", description: "YYYY-MM", schema: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$", example: "2026-12" } }
      ],
      responses: {
        200: jsonResponse("Attendance view.", { type: "object", properties: { subject: { type: "string" }, month: { type: "string" }, days: { type: "object" }, stats: { $ref: "#/components/schemas/AttendanceStats" }, overall: { $ref: "#/components/schemas/AttendanceStats" }, subjects: { type: "array", items: { type: "string" } } } }, { subject: "Mathematics", month: "2026-12", days: { "2026-12-01": "P", "2026-12-02": "L" }, stats: attendanceExample, overall: attendanceExample, subjects: ["Mathematics", "Physics"] }),
        400: { $ref: "#/components/responses/BadRequest" }
      }
    }
  },

  "/marks": {
    get: {
      tags: ["Academics"],
      summary: "Marks",
      description: "Public demo read. Per-subject scores, exams and overall average.",
      operationId: "getMarks",
      security: [],
      responses: { 200: jsonResponse("Marks view.", { type: "object", properties: { subjects: { type: "array", items: { type: "string" } }, marks: { type: "object" }, overall: { type: "object" } } }) }
    }
  },

  "/assignments": {
    get: {
      tags: ["Academics"],
      summary: "Assignments",
      description: "Public demo read. Assignments with effective status (pending, overdue, submitted, graded).",
      operationId: "getAssignments",
      security: [],
      responses: { 200: jsonResponse("Assignments view.", { type: "object", properties: { assignments: { type: "array", items: { type: "object" } }, pending: { type: "number" }, overdue: { type: "number" } } }) }
    }
  },

  "/projects": {
    get: {
      tags: ["Academics"],
      summary: "Projects",
      description: "Public demo read. Projects with progress and milestones.",
      operationId: "getProjects",
      security: [],
      responses: { 200: jsonResponse("Projects view.", { type: "object", properties: { projects: { type: "array", items: { type: "object" } } } }) }
    }
  },

  "/eligibility": {
    get: {
      tags: ["Academics"],
      summary: "Eligibility with the official CGPA",
      description: "Requires a token. Returns attendance, internal average, official CGPA/SGPA (10-point), fee dues, active backlogs and every eligibility check with the rule values. sgpaFromMarks is a separate, clearly-labelled marks-only value and is NOT the official SGPA.",
      operationId: "getEligibility",
      security: [{ bearerAuth: [] }],
      responses: {
        200: jsonResponse("Eligibility report.", { type: "object", properties: { student: { type: "string" }, attendance: { $ref: "#/components/schemas/AttendanceStats" }, internalAvg: { type: "number" }, academics: { $ref: "#/components/schemas/Academics" }, sgpa: { type: "number" }, cgpa: { type: "number" }, scale: { type: "string" }, sgpaFromMarks: { type: "number" }, feeDue: { type: "number" }, activeBacklogs: { type: "number" }, eligible: { type: "boolean" }, checks: { type: "array", items: { $ref: "#/components/schemas/EligibilityCheck" } }, computedAt: { type: "string", format: "date-time" } } }, { student: "1NH23CS294", attendance: attendanceExample, internalAvg: 80, academics: academicsExample, sgpa: 8.61, cgpa: 8.24, scale: "10-point", sgpaFromMarks: 8.5, feeDue: 2500, activeBacklogs: 1, eligible: false, checks: [{ key: "attendance", scope: "exam", label: "Attendance >= 75%", pass: true, detail: "83%" }, { key: "fees", scope: "exam", label: "Exam fees paid", pass: false, detail: "2500" }], computedAt: "2026-12-06T10:00:00.000Z" }),
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    }
  },

  "/corrections": {
    get: {
      tags: ["Attendance"],
      summary: "List correction requests",
      description: "Requires a token. Students see only their own; faculty see the subjects they teach; staff see all.",
      operationId: "listCorrections",
      security: [{ bearerAuth: [] }],
      responses: {
        200: jsonResponse("Correction requests.", { type: "object", properties: { corrections: { type: "array", items: { $ref: "#/components/schemas/Correction" } } } }),
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    },
    post: {
      tags: ["Attendance"],
      summary: "Request an attendance correction",
      description: "Student only. Requires Idempotency-Key: a double click or retry creates exactly one request.",
      operationId: "createCorrection",
      security: [{ bearerAuth: [] }],
      parameters: [idempotencyParam],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["subject", "date", "reason"], properties: { subject: { type: "string", example: "Mathematics" }, date: { type: "string", format: "date", example: "2026-11-22" }, reason: { type: "string", example: "I attended but was marked absent" }, requestedStatus: { type: "string", enum: ["P", "L", "A"], example: "P" } } } } } },
      responses: {
        201: jsonResponse("Correction created.", { type: "object", properties: { correction: { $ref: "#/components/schemas/Correction" } } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" },
        409: { $ref: "#/components/responses/Conflict" }
      }
    }
  },

  "/corrections/{id}/decision": {
    post: {
      tags: ["Attendance"],
      summary: "Approve or reject a correction",
      description: "Faculty of the subject (or staff). Approval updates attendance once and writes an audit entry; replaying the same Idempotency-Key does not apply it twice.",
      operationId: "decideCorrection",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string" } },
        idempotencyParam
      ],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["decision"], properties: { decision: { type: "string", enum: ["approve", "reject"] } } } } }},
      responses: {
        200: jsonResponse("Decision recorded.", { type: "object", properties: { correction: { $ref: "#/components/schemas/Correction" }, attendanceBefore: { type: "string", example: "A" }, attendanceAfter: { type: "string", example: "P" } } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" },
        404: { $ref: "#/components/responses/NotFound" },
        409: { $ref: "#/components/responses/Conflict" }
      }
    }
  },

  "/admin/attendance": {
    post: {
      tags: ["Attendance"],
      summary: "Mark attendance",
      description: "Faculty of the subject or staff. Records P, L, A or ML for one student, subject and date, and audits the change.",
      operationId: "markAttendance",
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["student", "subject", "date", "status"], properties: { student: { type: "string", example: "1NH23CS294" }, subject: { type: "string", example: "Mathematics" }, date: { type: "string", format: "date", example: "2026-11-24" }, status: { type: "string", enum: ["P", "L", "A", "ML"] } } } } }},
      responses: {
        200: jsonResponse("Attendance stored.", { type: "object", properties: { student: { type: "string" }, subject: { type: "string" }, date: { type: "string" }, before: { type: "string", nullable: true }, after: { type: "string" } } }, { student: "1NH23CS294", subject: "Mathematics", date: "2026-11-24", before: null, after: "A" }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" }
      }
    }
  },

  "/admin/attendance/status": {
    get: {
      tags: ["Attendance"],
      summary: "Read one attendance status",
      description: "Requires a token. Student: own record. Faculty: their subjects. Staff: all.",
      operationId: "attendanceStatus",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "subject", in: "query", required: true, schema: { type: "string" } },
        { name: "date", in: "query", required: true, schema: { type: "string", format: "date" } }
      ],
      responses: {
        200: jsonResponse("Stored status (null when never marked).", { type: "object", properties: { student: { type: "string" }, subject: { type: "string" }, date: { type: "string" }, status: { type: "string", nullable: true } } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" }
      }
    }
  },

  "/audit": {
    get: {
      tags: ["Attendance"],
      summary: "Audit history",
      description: "Requires a token. Students see only changes to their own records; staff see everything. Entries contain actor, action, entity and before/after detail, never grades or medical notes.",
      operationId: "getAudit",
      security: [{ bearerAuth: [] }],
      responses: {
        200: jsonResponse("Audit entries, newest first.", { type: "object", properties: { entries: { type: "array", items: { $ref: "#/components/schemas/AuditEntry" } } } }),
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    }
  },

  "/submissions": {
    get: {
      tags: ["Assignments"],
      summary: "List submissions",
      description: "Requires a token. Student: own submissions. Faculty: their subjects. Staff: all.",
      operationId: "listSubmissions",
      security: [{ bearerAuth: [] }],
      responses: {
        200: jsonResponse("Submissions visible to the caller.", { type: "object", properties: { submissions: { type: "array", items: { $ref: "#/components/schemas/Submission" } } } }),
        401: { $ref: "#/components/responses/Unauthorized" }
      }
    },
    post: {
      tags: ["Assignments"],
      summary: "Submit an assignment PDF",
      description: "Student (or staff). Requires Idempotency-Key. The PDF is validated (name, MIME, real %PDF header, <= 5 MB), stored privately and a timestamped receipt is persisted. Retrying with the same key never creates a duplicate. The file is only downloadable through GET /files/{id}.",
      operationId: "createSubmission",
      security: [{ bearerAuth: [] }],
      parameters: [idempotencyParam],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["title", "subject", "fileName", "fileBase64"], properties: { assignmentId: { type: "string", example: "a1" }, title: { type: "string", example: "Linear Algebra - Problem Set 5" }, subject: { type: "string", example: "Mathematics" }, fileName: { type: "string", example: "solutions.pdf" }, contentType: { type: "string", example: "application/pdf" }, fileBase64: { type: "string", format: "byte", description: "Base64 of the PDF bytes" }, teacher: { type: "string", example: "Dr. Priya Nair" } } } } }},
      responses: {
        201: jsonResponse("Stored with a receipt.", { type: "object", properties: { submission: { $ref: "#/components/schemas/Submission" }, receipt: { $ref: "#/components/schemas/Receipt" } } }, { submission: { id: "sbmx1", receiptId: "SBMX1", assignmentId: "a1", title: "Linear Algebra - Problem Set 5", subject: "Mathematics", usn: "1NH23CS294", fileName: "solutions.pdf", size: 48211, fileId: "fmx1", fileUrl: "/api/files/fmx1", status: "submitted", review: "awaiting_review", submittedAt: "2026-12-06T10:00:00.000Z" }, receipt: { submissionId: "sbmx1", receiptId: "SBMX1", submittedAt: "2026-12-06T10:00:00.000Z", fileName: "solutions.pdf", fileUrl: "/api/files/fmx1", size: 48211 } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        409: { $ref: "#/components/responses/Conflict" },
        413: { $ref: "#/components/responses/TooLarge" }
      }
    }
  },

  "/submissions/{id}/grade": {
    post: {
      tags: ["Assignments"],
      summary: "Grade or request a revision",
      description: "Faculty of the subject or staff. Requires Idempotency-Key. review: approved | rejected | needs_revision. The student sees the feedback and status on GET /submissions.",
      operationId: "gradeSubmission",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string" } },
        idempotencyParam
      ],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["review"], properties: { review: { type: "string", enum: ["approved", "rejected", "needs_revision"] }, grade: { type: "number", nullable: true, example: 18 }, feedback: { type: "string", example: "Good structure; recheck Q3." } } } } }},
      responses: {
        200: jsonResponse("Updated submission.", { type: "object", properties: { submission: { $ref: "#/components/schemas/Submission" } } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" },
        404: { $ref: "#/components/responses/NotFound" },
        409: { $ref: "#/components/responses/Conflict" }
      }
    }
  },

  "/files": {
    post: {
      tags: ["Files"],
      summary: "Upload a private file",
      description: "Requires a token. Stores bytes in a private container (never a public URL) and returns an authorized download path. kind=submission/document accepts PDF; kind=certificate also accepts JPEG/PNG/WebP. Max 5 MB; executable and script types are rejected.",
      operationId: "uploadFile",
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["fileName", "fileBase64"], properties: { fileName: { type: "string", example: "medical-certificate.pdf" }, contentType: { type: "string", example: "application/pdf" }, fileBase64: { type: "string", format: "byte" }, kind: { type: "string", enum: ["submission", "certificate", "document"], example: "certificate" }, subject: { type: "string", example: "Mathematics" } } } } }},
      responses: {
        201: jsonResponse("File stored privately.", { type: "object", properties: { file: { $ref: "#/components/schemas/FileMeta" }, fileUrl: { type: "string", example: "/api/files/fmx1" } } }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        413: { $ref: "#/components/responses/TooLarge" }
      }
    }
  },

  "/files/{id}": {
    get: {
      tags: ["Files"],
      summary: "Download a private file",
      description: "Requires a token. Allowed for the owner, faculty of the subject (or reviewing a certificate) and staff. Returns the original bytes; there is no public blob URL.",
      operationId: "downloadFile",
      security: [{ bearerAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: {
        200: { description: "Original bytes.", content: { "application/pdf": { schema: { type: "string", format: "binary" } }, "image/png": { schema: { type: "string", format: "binary" } } } },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" },
        404: { $ref: "#/components/responses/NotFound" }
      }
    }
  },

  "/grievances": {
    get: {
      tags: ["Demo resources"],
      summary: "List grievances",
      description: "Public demo resource (no auth in this build).",
      operationId: "listGrievances",
      security: [],
      responses: { 200: jsonResponse("Stored grievances.", { type: "object", properties: { grievances: { type: "array", items: { type: "object" } } } }) }
    },
    post: {
      tags: ["Demo resources"],
      summary: "Raise an anonymous grievance",
      description: "Public demo resource (no auth in this build). Text 5-2000 characters.",
      operationId: "createGrievance",
      security: [],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["text"], properties: { text: { type: "string", example: "The projector in B-204 is broken." }, category: { type: "string", example: "Infrastructure" }, severity: { type: "string", example: "medium" } } } } }},
      responses: {
        201: jsonResponse("Grievance stored.", { type: "object", properties: { grievance: { type: "object" } } }),
        400: { $ref: "#/components/responses/BadRequest" }
      }
    }
  },

  "/sync": {
    post: {
      tags: ["Sync"],
      summary: "Server-side academic sync",
      description: "Faculty or staff. Applies inbox items to assignments/exams. Conflicting proposals for the same assignment are NOT auto-applied: they are returned in conflicts and both items stay unprocessed for review. Every applied change is logged with old value, new value and source.",
      operationId: "runSync",
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: { state: { type: "object", properties: { subjects: { type: "array", items: { type: "string" } }, assignments: { type: "array", items: { type: "object" } }, exams: { type: "array", items: { type: "object" } }, syncInbox: { type: "array", items: { type: "object" } } } } } } } }},
      responses: {
        200: jsonResponse("Sync result.", { type: "object", properties: { applied: { type: "number" }, conflicts: { type: "array", items: { type: "object" } }, log: { type: "array", items: { type: "object" } }, proposals: { type: "array", items: { type: "object" } } } }, { applied: 1, conflicts: [{ kind: "deadline_conflict", assignmentId: "a1", proposals: [{ date: "2026-12-10", source: "LMS" }, { date: "2026-12-12", source: "Email" }], message: "Conflicting due dates proposed; not applied automatically." }], log: [{ source: "LMS", kind: "deadline", before: "2026-12-01", after: "2026-12-10" }] }),
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" }
      }
    }
  },

  "/appointments": {
    get: {
      tags: ["Student services"],
      summary: "List your faculty appointments",
      description: "Student only. Returns bookings owned by the authenticated account.",
      operationId: "listAppointments",
      security: [{ bearerAuth: [] }],
      responses: { 200: jsonResponse("Your bookings.", { type: "object", properties: { appointments: { type: "array", items: { type: "object" } } } }), ...studentServiceAuthErrors }
    },
    post: {
      tags: ["Student services"],
      summary: "Request a faculty appointment",
      description: "Student only. Use the same key and details to retry. The server returns the current status of the existing booking.",
      operationId: "bookAppointment",
      security: [{ bearerAuth: [] }],
      parameters: [{ ...idempotencyParam, description: "Client-generated key tied to one booking request. Reuse it on retry.", schema: { type: "string", minLength: 8, maxLength: 120, pattern: "^[a-zA-Z0-9_-]+$" } }],
      requestBody: { required: true, content: { "application/json": { schema: {
        type: "object", required: ["subject", "date", "slot", "purpose", "mode"],
        properties: { subject: { type: "string" }, date: { type: "string", format: "date" }, slot: { type: "string" }, purpose: { type: "string" }, mode: { type: "string", enum: ["In person", "Online"] } }
      } } } },
      responses: {
        200: jsonResponse("Current booking after a retry.", appointmentResponse),
        201: jsonResponse("New booking request.", appointmentResponse),
        400: { $ref: "#/components/responses/BadRequest" },
        409: jsonResponse("This key is linked to different booking details.", errorSchema),
        ...studentServiceAuthErrors
      }
    }
  },

  "/appointments/{id}/cancel": {
    post: {
      tags: ["Student services"],
      summary: "Cancel your appointment",
      description: "Student only. Repeating the request returns the same cancelled booking.",
      operationId: "cancelAppointment",
      security: [{ bearerAuth: [] }],
      parameters: [serviceRecordId],
      responses: {
        200: jsonResponse("Cancelled booking.", appointmentResponse),
        404: { $ref: "#/components/responses/NotFound" },
        ...studentServiceAuthErrors
      }
    }
  },

  "/demo-fees": {
    get: {
      tags: ["Student services"],
      summary: "List sample fees and your demo receipts",
      description: "Student only. Sample balances and receipts are separate from official fee and eligibility data.",
      operationId: "listDemoFees",
      security: [{ bearerAuth: [] }],
      responses: { 200: jsonResponse("Sample fees and current demo payment status.", { type: "object", properties: { fees: { type: "array", items: { type: "object" } } } }), ...studentServiceAuthErrors }
    }
  },

  "/demo-fees/{id}/pay": {
    post: {
      tags: ["Student services"],
      summary: "Record a demo fee payment",
      description: "Student only. Issues one receipt per account and fee. A retry returns that receipt even if the selected demo method changes. No funds are moved.",
      operationId: "payDemoFee",
      security: [{ bearerAuth: [] }],
      parameters: [serviceRecordId],
      requestBody: { required: true, content: { "application/json": { schema: {
        type: "object", required: ["method"], properties: { method: { type: "string", enum: ["upi", "card", "netbanking"] } }
      } } } },
      responses: {
        200: jsonResponse("Existing demo receipt.", demoFeeResponse),
        201: jsonResponse("New demo receipt.", demoFeeResponse),
        400: { $ref: "#/components/responses/BadRequest" },
        404: { $ref: "#/components/responses/NotFound" },
        ...studentServiceAuthErrors
      }
    }
  },

  "/sandbox/reset": {
    post: {
      tags: ["Sandbox"],
      summary: "Reset the disposable sandbox",
      description: "Staff or a sandbox account. Clears sandbox submissions, files, corrections, booking requests, demo receipts, idempotency keys and audit entries, restores attendance rows to the seeded baseline, and drops the data cache.",
      operationId: "resetSandbox",
      security: [{ bearerAuth: [] }],
      responses: {
        200: jsonResponse("Sandbox reset.", { type: "object", properties: { reset: { type: "boolean" }, sandboxAccounts: { type: "array", items: { type: "string" } }, cleared: { type: "object" }, attendance: { type: "object" }, at: { type: "string", format: "date-time" } } }, { reset: true, sandboxAccounts: ["SBX-STU01", "SBX-FAC01"], cleared: { submissions: 2, files: 2, corrections: 1, idempotency: 3, audit: 4 }, attendance: { restored: 1, removed: 0 }, at: "2026-12-06T10:00:00.000Z" }),
        401: { $ref: "#/components/responses/Unauthorized" },
        403: { $ref: "#/components/responses/Forbidden" }
      }
    }
  }
};

const spec = {
  openapi: "3.0.3",
  info: {
    title: "EduPulse Student Dashboard API",
    version: "1.0.0",
    description: [
      "Backend for the EduPulse student dashboard.",
      "",
      "**Sign in.** POST /auth/login with a demo or sandbox account returns a bearer token (8h). Send it as `Authorization: Bearer <token>`.",
      "",
      "**Demo accounts (Demo@1234):** 1NH23CS294 (student), FAC001 (faculty, Mathematics), FAC002 (faculty, Computer Science), STAFF01 (staff).",
      "",
      "**Sandbox accounts (Sandbox@1234):** SBX-STU01 (student), SBX-FAC01 (faculty, Mathematics). POST /sandbox/reset clears everything they created.",
      "",
      "**Attendance policy (one definition):** Present + Late + approved Medical count as attended; Cancelled classes are excluded; rate = attended / (attended + absent).",
      "",
      "**CGPA/SGPA:** one official value on the college's 10-point scale (CGPA 8.24 / 10). Any marks-only value is labelled sgpaFromMarks and is not official.",
      "",
      "**Retries.** Send an `Idempotency-Key` on writes that document it. Demo payments use the account and fee ID to identify retries.",
      "",
      "**Files** are private: uploaded bytes are only retrievable through GET /files/{id} with authorization."
    ].join("\n")
  },
  servers: [{ url: "/api", description: "Function App route prefix" }],
  tags: [
    { name: "Service", description: "Health and documentation." },
    { name: "Auth", description: "Sign in, current account, institution SSO." },
    { name: "Academics", description: "Profile, summary, attendance, marks, assignments, projects, eligibility." },
    { name: "Attendance", description: "Corrections, teacher marking, audit." },
    { name: "Assignments", description: "PDF submissions, receipts, grading." },
    { name: "Student services", description: "Appointment requests and demo fee payments." },
    { name: "Files", description: "Private, access-controlled storage." },
    { name: "Sync", description: "Server-side academic sync with conflict detection." },
    { name: "Sandbox", description: "Disposable test accounts and reset." },
    { name: "Demo resources", description: "Public demo resources." }
  ],
  paths: paths,
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT-like signed token" }
    },
    responses: commonResponses,
    schemas: {
      Error: errorSchema,
      User: {
        type: "object",
        properties: {
          usn: { type: "string", example: "1NH23CS294" },
          name: { type: "string", example: "Vignesh V" },
          role: { type: "string", enum: ["student", "faculty", "staff"] },
          demo: { type: "boolean" },
          sandbox: { type: "boolean" },
          program: { type: "string", nullable: true },
          subjects: { type: "array", items: { type: "string" }, description: "Subjects a faculty account may act on." }
        }
      },
      Academics: {
        type: "object",
        description: "The ONE official academic summary, 10-point scale.",
        properties: {
          cgpa: { type: "number", example: 8.24 },
          sgpa: { type: "number", example: 8.61 },
          creditsEarned: { type: "number", example: 96 },
          creditsTotal: { type: "number", example: 120 },
          scale: { type: "string", example: "10-point" }
        }
      },
      Semester: { type: "object", properties: { sem: { type: "number" }, year: { type: "string" }, sgpa: { type: "number", nullable: true }, credits: { type: "number" }, status: { type: "string" } } },
      AttendanceStats: {
        type: "object",
        description: "Canonical attendance breakdown. rate = (present+late+medical) / (present+late+medical+absent).",
        properties: {
          present: { type: "number", example: 258 },
          late: { type: "number", example: 45 },
          absent: { type: "number", example: 63 },
          medical: { type: "number", example: 0 },
          cancelled: { type: "number", example: 0 },
          total: { type: "number", example: 366 },
          attended: { type: "number", example: 303 },
          held: { type: "number", example: 366 },
          rate: { type: "number", example: 83 }
        }
      },
      EligibilityCheck: { type: "object", properties: { key: { type: "string" }, scope: { type: "string" }, label: { type: "string" }, pass: { type: "boolean" }, detail: { type: "string" } } },
      Correction: { type: "object", properties: { id: { type: "string" }, student: { type: "string" }, subject: { type: "string" }, date: { type: "string" }, reason: { type: "string" }, requestedStatus: { type: "string" }, status: { type: "string", example: "pending" }, decidedAt: { type: "string", nullable: true } } },
      Submission: {
        type: "object",
        properties: {
          id: { type: "string" }, receiptId: { type: "string" }, assignmentId: { type: "string" }, title: { type: "string" }, subject: { type: "string" },
          usn: { type: "string" }, fileName: { type: "string" }, size: { type: "number" }, fileId: { type: "string" }, fileUrl: { type: "string" },
          status: { type: "string", enum: ["submitted", "needs_revision", "graded"] },
          review: { type: "string", enum: ["awaiting_review", "approved", "rejected", "needs_revision"] },
          grade: { type: "number", nullable: true }, feedback: { type: "string" },
          submittedAt: { type: "string", format: "date-time" }, gradedAt: { type: "string", format: "date-time", nullable: true }
        }
      },
      Receipt: { type: "object", properties: { submissionId: { type: "string" }, receiptId: { type: "string" }, submittedAt: { type: "string", format: "date-time" }, assignmentId: { type: "string" }, fileName: { type: "string" }, fileId: { type: "string" }, fileUrl: { type: "string" }, size: { type: "number" }, teacher: { type: "string" } } },
      FileMeta: { type: "object", properties: { id: { type: "string" }, ownerUsn: { type: "string" }, kind: { type: "string" }, subject: { type: "string" }, fileName: { type: "string" }, contentType: { type: "string" }, size: { type: "number" }, createdAt: { type: "string", format: "date-time" } } },
      AuditEntry: { type: "object", properties: { id: { type: "string" }, at: { type: "string", format: "date-time" }, actor: { type: "string" }, actorRole: { type: "string" }, action: { type: "string" }, entity: { type: "string" }, entityId: { type: "string" }, subject: { type: "string" }, detail: { type: "string" } } }
    }
  }
};

module.exports = { spec };
