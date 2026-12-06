# EduPulse API — Phase 1

HTTP API for the EduPulse student dashboard, built with **Azure Functions (Node.js, v4 programming model)** and **Azure Table Storage**.

Phase 1 goal: prove the full path — static site → API → database → Azure — without breaking the live demo. Every endpoint returns the same demo data the site already shows.

## Endpoints

| Method | Route | Returns |
|---|---|---|
| GET | `/api/health` | status, data mode, server time |
| GET | `/api/me` | demo user + subject list |
| GET | `/api/summary` | dashboard aggregates + 30-day attendance trend |
| GET | `/api/attendance?subject=Mathematics&month=2026-12` | month calendar, subject stats, overall stats |
| GET | `/api/marks` | marks per subject + overall grade |
| GET | `/api/assignments` | assignments with computed `effectiveStatus` |
| GET | `/api/projects` | projects and tasks |

Errors use a consistent shape:

```json
{ "error": { "code": "invalid_month", "message": "month must use the YYYY-MM format." } }
```

## Architecture

```
Browser (Azure Storage static website)
        │  fetch() + CORS
        ▼
Azure Functions · Central India · Consumption plan
        │  @azure/data-tables
        ▼
Azure Table Storage (EduUsers, EduAttendance, EduMarks, EduAssignments, EduProjects)
```

The API works in two modes:

- **memory** — no configuration; serves the deterministic seed data from `src/lib/seed.js` (identical to the frontend's `js/data.js`).
- **table** — reads from Table Storage when `EDUPULSE_TABLE_CONNECTION` is set and the tables are seeded.

`/api/health` reports which mode is active.

## Run locally

Prerequisites: Node.js 20+ and [Azure Functions Core Tools v4](https://learn.microsoft.com/azure/azure-functions/functions-run-local).

```powershell
cd "C:\Users\user\Documents\Default Project\EduPulse\api"
npm install
Copy-Item local.settings.json.example local.settings.json
npm start
```

Test it:

```powershell
curl http://localhost:7071/api/health
curl http://localhost:7071/api/summary
```

> Local Functions needs `AzureWebJobsStorage`. The example points at Azurite (`UseDevelopmentStorage=true`). Start Azurite with `npx azurite --silent` in a second terminal, or replace the value with a real storage connection string.

### Use Table Storage locally

1. Azure portal → storage account `edupulsevignesh` → **Security + networking → Access keys** → copy the **Connection string**.
2. Paste it into `local.settings.json` as `EDUPULSE_TABLE_CONNECTION`.
3. Seed the tables:

```powershell
npm run seed
```

4. Restart `npm start`; `/api/health` should report `"dataMode": "table"`.

The seed script is idempotent and writes 1 user, 366 attendance rows, 6 marks, 6 assignments and 3 projects.

## Run the tests

```powershell
npm test
```

The suite covers the calculation layer (attendance rules, grade boundaries, summary numbers) and calls every HTTP handler directly — no Functions host needed.

## Deploy to Azure

Your subscription policy allows only `centralindia`, `koreacentral`, `uaenorth`, `malaysiawest` and `indonesiacentral`. Use **Central India**.

1. **Create the Function App**
   - Portal → Create a resource → Function App
   - Subscription: Azure for Students
   - Resource group: `edupulse-rg`
   - Name: e.g. `edupulse-api-vignesh` (must be globally unique)
   - Publish: **Code**
   - Runtime: **Node.js 20 or 22**
   - Region: **Central India**
   - Plan: **Consumption** (if the portal only offers Flex Consumption, verify Central India is available; otherwise use another allowed region)
   - Storage: create a new account (e.g. `edupulsefnstorage`) — don't reuse the static site account.

2. **Application settings** (Configuration → Application settings)
   - `EDUPULSE_ALLOWED_ORIGIN` = `https://edupulsevignesh.z29.web.core.windows.net`
   - `EDUPULSE_TABLE_CONNECTION` = storage connection string (optional in Phase 1; without it the API serves seed data in memory)
   - Leave the portal **CORS** list empty — the functions set the header themselves from `EDUPULSE_ALLOWED_ORIGIN`.

3. **Deploy the code** — pick one:
   - **VS Code**: install the Azure Functions extension → sign in → right-click the `api` folder → *Deploy to Function App*.
   - **Core Tools + Azure CLI**:
     ```powershell
     npm i -g azure-functions-core-tools@4 --unsafe-perm true
     winget install Microsoft.AzureCLI
     az login
     cd api
     func azure functionapp publish edupulse-api-vignesh
     ```
   - **GitHub Actions**: copy `deploy/github-actions.example.yml` to `.github/workflows/azure-functions-api.yml`, add the `AZURE_FUNCTIONAPP_PUBLISH_PROFILE` secret, push to `main`.

4. **Verify**
   ```
   https://edupulse-api-vignesh.azurewebsites.net/api/health
   https://edupulse-api-vignesh.azurewebsites.net/api/summary
   ```

## Connect the frontend

Add the API base and the client wrapper before `js/app.js`:

```html
<script>window.EDUPULSE_API_BASE = "https://edupulse-api-vignesh.azurewebsites.net/api";</script>
<script src="js/data.js"></script>
<script src="js/api.js"></script>
<script src="js/charts.js"></script>
<script src="js/app.js"></script>
```

Then read from the API:

```js
const summary = await EduAPI.getSummary();
console.log(summary.attendance.rate);
```

`js/api.js` falls back to the local `Edu.*` data whenever the API is not configured, times out, or returns an error — so the static site keeps working during the migration. Only the views you change need to call `EduAPI`.

## Roadmap

- **Phase 1 (this)** — read-only API, seed data, tests, deployment.
- **Phase 2** — writes: `POST /api/attendance`, `PATCH /api/assignments/:id`, `PATCH /api/projects/:id/tasks/:taskId`; per-user partition keys.
- **Phase 3** — authentication: `POST /api/auth/login` with bcrypt-hashed passwords, JWT validation, role checks (student vs teacher), remove the public `anonymous` auth level.
- **Phase 4** — validation library, rate limiting on login, pagination, Application Insights traces, GitHub Actions CI/CD, cache headers.

## Cost

The Functions Consumption free grant covers 1 million executions and 400,000 GB-s per month. This demo uses a few thousand calls; Table Storage for this data is fractions of a cent. Everything draws from the $100 Azure for Students credit.

## Security notes

- Phase 1 data is fictional and read-only, so `authLevel: "anonymous"` is acceptable.
- Never put storage keys or connection strings in `js/` — the browser can read them. Only the API holds them.
- Before adding writes, lock `EDUPULSE_ALLOWED_ORIGIN` down and add authentication/authorization (Phase 3).

---

## Security & verified workflows (protected API)

The public read endpoints (/me, /summary, /attendance, ...) stay open for the demo site.
Everything below requires a signed-in account.

### Demo accounts (synthetic, separate from academic records)

| USN | Role | Scope | Password |
|---|---|---|---|
| 1NH23CS294 | student | own records | Demo@1234 |
| FAC001 | faculty | Mathematics | Demo@1234 |
| FAC002 | faculty | Computer Science | Demo@1234 |
| STAFF01 | staff | office-wide | Demo@1234 |

Passwords are hashed with scrypt at boot; the USN is only an identifier. Real deployments should
replace the login handler with the institution's identity provider (OIDC/SAML) - token format and
role checks stay unchanged.

### Endpoints

| Method | Route | Who | What |
|---|---|---|---|
| POST | /api/auth/login | anyone | { usn, password } -> { token, user } |
| GET | /api/auth/me | signed in | current account |
| GET | /api/eligibility | student/faculty/staff | attendance, SGPA/CGPA, eligibility checks |
| GET | /api/corrections | student: own � faculty: their subjects � staff: all | correction requests |
| POST | /api/corrections | student | request a correction (needs Idempotency-Key) |
| POST | /api/corrections/{id}/decision | faculty of the subject | approve/reject (needs Idempotency-Key) |
| POST | /api/admin/attendance | faculty of the subject | mark P/L/A/ML |
| GET | /api/admin/attendance/status | student own / faculty / staff | read one status |
| GET | /api/audit | student: own history � staff: all | who changed what and when |

Send the token as Authorization: Bearer <token>.

### Guarantees

- **Authorization is server-side** in every handler (
equireAuth(request, roles) plus subject/ownership checks).
- **Idempotent writes**: replaying a request with the same Idempotency-Key returns the first response and never creates a second record (double clicks, retries).
- **Audited changes**: attendance corrections record actor, action, before/after and time; students can read their own history.
- **Centralized calculations** in src/lib/academics.js (attendance rate, 10-point grades, SGPA/CGPA, eligibility rules).

### Operations

- Errors are logged through the Functions runtime into Application Insights; audit details never include grades or medical notes.
- Backup and restore (verified by reading everything back):

`powershell
node scripts/backup-tables.js  backup.json
node scripts/restore-tables.js backup.json
`

### Tests


pm test covers login/roles, cross-account isolation, idempotent double submits, the
correction-approval workflow (attendance updated once + audit trail), and eligibility calculations.

---

## API documentation, sandbox and consistency

### Where to look

| URL | What |
|---|---|
| https://edupulse-api.azurewebsites.net/api/docs | Service overview: every endpoint, auth, policies, sandbox accounts |
| https://edupulse-api.azurewebsites.net/api/swagger/index.html | Swagger UI (try it out) |
| https://edupulse-api.azurewebsites.net/api/openapi.json | OpenAPI 3.0 document (also committed as pi/openapi.json) |
| https://edupulse-api.azurewebsites.net/api/health | Health, data mode, docs links |

Regenerate the committed OpenAPI file after editing src/lib/openapi.js:

`powershell
node scripts/export-openapi.js
`

### Student services

- `GET /api/appointments` lists the signed-in student's bookings. `POST /api/appointments` creates a pending request. Keep the same `Idempotency-Key` and booking details when retrying. `POST /api/appointments/{id}/cancel` can be repeated safely.
- `GET /api/demo-fees` returns sample fees and demo receipts. `POST /api/demo-fees/{id}/pay` accepts a demo method and returns one receipt per student and fee. These receipts do not affect official balances or eligibility.

Set `EDUPULSE_TABLE_CONNECTION` for persistence across Azure Functions instances and restarts. The API creates `EduAppointments` and `EduDemoPayments` on first use. With no connection configured, the local API stores the records in memory. The browser's standalone demo still keeps its sample records on the device.

### Sandbox (disposable test accounts)

| USN | Role | Password |
|---|---|---|
| SBX-STU01 | student | Sandbox@1234 |
| SBX-FAC01 | faculty (Mathematics) | Sandbox@1234 |

POST /api/sandbox/reset (staff or a sandbox account) clears sandbox submissions, files,
corrections, appointment requests, demo receipts, idempotency keys and audit entries, restores attendance rows to the seeded
baseline, and drops the data cache.

### What the tests pin down

- **One attendance calculation** across /summary, /attendance and /eligibility; the
  breakdown is reproducible from the counts.
- **One official CGPA/SGPA** (8.24 / 10, SGPA 8.61) across /me, /summary and
  /eligibility; sgpaFromMarks is separate and never called official.
- **Per-account isolation**: a student only sees their own submissions; files are readable by
  the owner, the subject teacher or staff.
- **Submissions survive a refresh without duplicates**: retrying with the same
  Idempotency-Key returns the first receipt and creates no second record.
