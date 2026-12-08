# MedSlot — Clinic Appointment Booking System

**ITUE301: Advanced Web Development Frameworks | Set B practical**  
A React + Express + MongoDB appointment-booking application implementing the five tasks in the supplied practical sheet.

## What is included

- **Task 1 — React architecture, routing and state:** React Router routes `/`, `/book/:doctorId`, `/api/v1/appointments`, `/doctor`; protected patient/doctor views; login/logout state; doctor search; appointment status filters and cards; responsive UI.
- **Task 2 — API consumption, lazy loading and performance:** Axios API client with Bearer-token interceptor; async doctor and appointment loading; route-level `React.lazy`/`Suspense`; loading/error states; API response timing and Node process metrics at `/api/metrics`; browser measurement instructions in `evidence/PERFORMANCE.md`.
- **Task 3 — Express REST API, middleware and JWT:** registration/login, doctors and appointments endpoints; JWT authentication; role authorization; request logging, CORS, rate limiting, validation, 404 and global error handling.
- **Task 4 — MongoDB/Mongoose:** User, Doctor and Appointment schemas; field validation, references, timestamps and indexes; duplicate-slot checks; appointment lifecycle and ownership rules.
- **Task 5 — caching, event-driven work and scaling:** Redis cache with process-memory fallback; doctor-list cache TTL and invalidation; appointment events; separate reminder worker demonstration; scale-out/load-balancer notes.

> The practical sheet asks for real screenshots and performance evidence. Those must be captured on the machine where the project is run. The evidence folder contains a checklist and a table template; no fabricated screenshots or benchmark results are included.

## Requirements

- Node.js 20 LTS or newer (Node 18.18+ should also work)
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Redis optional (the app falls back to an in-process TTL cache if Redis is not running)
- VS Code or another editor; Postman for API testing

## 1. Start MongoDB

Install MongoDB Community Server and start the MongoDB service. The default local URI is:

```text
mongodb://127.0.0.1:27017/medslot
```

You can inspect the database using MongoDB Compass. Redis is optional; if installed, start it on `localhost:6379`.

## 2. Configure and start the backend

Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and update `JWT_SECRET` to a long random value. Keep the local MongoDB URI if using a local database.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
npm run seed
npm run dev
```

macOS/Linux:

```bash
cp .env.example .env
npm run seed
npm run dev
```

The API runs at `http://localhost:6000`. Test `http://localhost:6000/api/health` before opening the frontend.

## 3. Start the frontend

Open a second terminal in `frontend`:

```bash
npm install
```

Copy `.env.example` to `.env` (the default API URL is correct for local use), then:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
npm run dev
```

```bash
# macOS/Linux
cp .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173`.

## Demo accounts

Run `npm run seed` in `backend` before using these accounts.

| Role | Email | Password |
|---|---|---|
| Patient | `patient@medslot.test` | `Patient@123` |
| Doctor | `doctor@medslot.test` | `Doctor@123` |
| Admin | `admin@medslot.test` | `Admin@123` |

Public registration requires a 10-digit phone number and deliberately creates **patient** accounts only. Doctor/admin accounts are seeded for the practical demo; do not use demo passwords in a deployed system.

## Application walkthrough

1. Open the home page and search the seeded doctors by name/specialty.
2. Sign in as the patient (or register a new patient account).
3. Select a doctor, choose a future date, time slot and visit type, then confirm.
4. Open **My appointments**. Try the status filters and cancel a booked appointment.
5. Sign in as the doctor using the demo doctor account. Open **Doctor panel** and move an appointment through `checked-in`, `in-consultation`, and `completed`.
6. Open MongoDB Compass and inspect `users`, `doctors` and `appointments` in the `medslot` database.

## REST API reference

Base URL: `http://localhost:6000/api/v1` (the short `/api` aliases are also enabled for the included UI). Protected routes require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/health` | Public | API health check |
| POST | `/api/v1/auth/register` | Public | Register patient |
| POST | `/api/v1/auth/login` | Public | Login and receive JWT |
| GET | `/api/v1/auth/me` | Authenticated | Current user |
| GET | `/api/v1/doctors` | Public | List available doctors; optional `?specialization=cardiology` |
| PATCH | `/api/v1/doctors/:id` | Admin | Update doctor details/availability |
| POST | `/api/v1/appointments` | Patient | Book appointment; returns HTTP 201 |
| GET | `/api/v1/appointments/my` | Patient | Patient appointments; optional `?status=booked` |
| GET | `/api/v1/appointments` | Doctor/Admin | Clinic appointment list; optional status filter |
| PATCH | `/api/v1/appointments/:id/cancel` | Owner patient/Admin | Cancel appointment |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Update visit status |
| GET | `/api/v1/metrics` | Public | Cache mode, uptime and process memory |

### Example Postman requests

**Register** — `POST /api/v1/auth/register`

```json
{"name":"Test Patient","email":"test@example.com","password":"Test@12345","phone":"9876543210"}
```

**Login** — `POST /api/v1/auth/login`

```json
{"email":"patient@medslot.test","password":"Patient@123"}
```

Copy `token` from the response and set Postman Authorization → Bearer Token.

**Book appointment** — `POST /api/v1/appointments`

```json
{"doctor":"<DOCTOR_OBJECT_ID_FROM_GET_DOCTORS>","date":"2027-01-15","timeSlot":"10:00","visitType":"in-person","notes":"Routine check-up"}
```

Use a future date and a real doctor `_id` returned by `GET /api/v1/doctors`.

**Doctor status update** — `PATCH /api/v1/appointments/<APPOINTMENT_ID>/status`

```json
{"status":"checked-in"}
```

**Cancel appointment** — `PATCH /api/v1/appointments/<APPOINTMENT_ID>/cancel` (patient owner or admin token).

## Task 4 schema and business-rule notes

- `User`: required name/email/password; unique lowercase email; password hashed with bcrypt; phone must be 10 digits when supplied; role enum is patient/doctor/admin.
- `Doctor`: required name/specialization; consultation fee range ₹100–₹2,000; availability flag; specialization/availability index.
- `Appointment`: references patient and doctor; required date/time slot; visit type and status enums; timestamps; indexes for doctor/date/slot/status and patient/date.
- Booking validates doctor availability, rejects past dates, and checks whether that doctor already has a non-cancelled appointment for the selected date/time. Cancellation records `cancelledAt`; cancelled slots can be booked again. Patient ownership is checked before cancellation.

For a production deployment, enforce slot uniqueness atomically (for example, a dedicated slot-reservation collection with a unique compound index or a transaction) to close simultaneous-request race conditions. The practical implementation performs the required pre-insert conflict check but is not a substitute for that production-grade atomic reservation strategy.

## Task 5 cache, event and scaling demonstration

- `GET /api/v1/doctors` caches results for 60 seconds. First request reports `cache: MISS`; repeated request reports `cache: HIT`.
- If Redis is reachable, Redis is used; otherwise an in-process Map with TTL is used. `/api/metrics` reports which mode is active.
- Updating a doctor invalidates doctor cache entries. Booking/cancellation/status changes invalidate appointment cache namespace.
- Appointment create/cancel operations emit named Node events and log them in the API terminal.
- `npm run worker` starts a separate reminder-demo process that checks upcoming booked appointments every 60 seconds and logs reminder messages. It is a demonstration worker; no real SMS is sent.
- For horizontal scaling, run multiple stateless API instances behind Nginx/another load balancer, share MongoDB and Redis, and use a durable queue (BullMQ/RabbitMQ) for notifications. Do not use the in-memory cache or in-process event emitter as cross-instance infrastructure.

## Troubleshooting

- **MongoDB connection refused:** start MongoDB service and check `MONGO_URI`.
- **Port 6000 in use:** set another `PORT` in backend `.env` and update `VITE_API_URL` in frontend `.env`.
- **CORS error:** set `CLIENT_ORIGIN=http://localhost:5173` in backend `.env`.
- **No doctors displayed:** run `npm run seed` in backend after MongoDB is running.
- **401 response:** log in again; the JWT is stored in browser local storage for this demo.
- **Redis warning:** safe to ignore for the practical; memory-cache fallback is enabled.

## Build check

From `frontend`, run `npm run build`. From `backend`, run `node --check src/server.js` (and optionally `node --check` for each file under `src`).
