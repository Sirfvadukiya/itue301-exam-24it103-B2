# Practical evidence — capture on your own system

The assignment requests screenshots of the UI, Postman responses, MongoDB documents, console event logs, cache timing and a small scaling analysis. Capture genuine screenshots after running the app; do not submit invented timing values.

## Required screenshots checklist

- [ ] `01-home-doctors.png` — Home page with doctor cards and search.
- [ ] `02-booking.png` — Appointment booking form.
- [ ] `03-my-appointments.png` — Appointment card with status badge and filter chips.
- [ ] `04-doctor-panel.png` — Doctor dashboard with status selector.
- [ ] `05-postman-201.png` — `POST /api/appointments` successful HTTP 201 response.
- [ ] `06-postman-409.png` — Try to book the same doctor/date/time again; expected HTTP 409.
- [ ] `07-network-slow3g.png` — Chrome DevTools Network tab with Slow 3G selected and a route chunk loading (React lazy loading).
- [ ] `08-postman-headers.png` — Response headers showing status and timing.
- [ ] `09-api-event-log.png` — Backend terminal showing `[EVENT] appointment:created` and/or `appointment:cancelled`.
- [ ] `10-mongodb-appointment.png` — MongoDB Compass showing a saved Appointment document with populated ObjectId references.
- [ ] `11-cache-first-request.png` and `12-cache-hit.png` — First and repeated `GET /api/doctors` responses (`MISS`, then `HIT`).

## Cache timing table

Run the same GET request several times and record timings from Postman or browser DevTools. Clear/restart the API between cold runs if you want a fresh in-memory cache.

| Run | Expected cache label | Actual response time (ms) |
|---|---|---|
| 1 | MISS | Fill from your run |
| 2 | HIT | Fill from your run |
| 3 | HIT | Fill from your run |
| 4 | HIT | Fill from your run |
| 5 | HIT | Fill from your run |

## Scaling analysis

With one backend instance, each API process handles its own HTTP requests. Adding multiple instances behind a load balancer increases request-handling capacity, but instances must share MongoDB and Redis. The local memory fallback is process-specific and will not share cache entries. The in-process EventEmitter also reaches only listeners in the same process; use a durable shared queue such as BullMQ with Redis or RabbitMQ for production background jobs. Monitor p95/p99 latency, error rate, CPU, memory, MongoDB query latency and queue depth before and after scaling. Record measured results rather than assuming linear speed-up.
