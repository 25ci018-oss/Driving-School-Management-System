# FirstGear Driving School Management System (Frontend)

Mobile-first React frontend for **FirstGear Driving School**, Pune, India (`MH-12` / `MH-14`).  
Designed around **"The Road to Licence"** — high-contrast asphalt (`#1F2328`), signal yellow (`#FFC400`), L-plate red (`#D7262B`), go green (`#1E8E5A`), and paper white (`#FAFAF7`), using **Overpass** headings and **Atkinson Hyperlegible** body text.

> **Frontend only.** No backend or database code is included. All API calls live in `/src/api` and switch automatically between **Mock Mode** (realistic Pune sample data) and your **Spring Boot + PostgreSQL REST API** via `VITE_API_URL`.

---

## Tech Stack
- **React 19** + **Vite 6** (JavaScript)
- **React Router v7** (protected role-based routes)
- **Axios** (JWT Bearer interceptor + centralized 401 handling)
- **Tailwind CSS v4** (custom theme tokens + `@media print` PDF support)
- **lucide-react** icons + custom lightweight inline SVGs (car, scooter, road signs, winding road, skill dials)
- **Currency & Timezone:** `INR` (`en-IN`) and `Asia/Kolkata` (IST)

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run in Mock Mode (no backend required)
npm run dev
```

Open **http://127.0.0.1:5173/** in your browser and tap any of the 6 demo role buttons on the Login screen:
- **Learner (Car + Licence)** — Aarav Kulkarni (12/20 lessons, Stage: Lessons)
- **Learner (Two-Wheeler)** — Ananya Deshpande (Woman instructor, Stage: LL Issued)
- **Office Desk** — Meera Gokhale (Schedule, Enquiries, Enroll, Learners, Licences, Vehicles, Fees)
- **Instructor** — Sneha Deshmukh (Today's route, Breakdown button, One-thumb Skill Dials)
- **Parent (View Only)** — Vivek Kulkarni (Child's progress & GST payments)
- **Owner** — Vikramaditya More (Plain answers first, all Office tools, Reports CSV/PDF, Settings)

### Build for Production
```bash
npm run build
npm run preview
```

---

## Connecting to Your Spring Boot Backend

Copy `.env.example` to `.env` and set `VITE_API_URL`:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

When `VITE_API_URL` is empty, `/src/api` runs in **Mock Mode** using `localStorage`-backed sample data so edits persist across refreshes. When set, every Axios request sends:

```http
Authorization: Bearer <jwt_token>
```

---

## Courses & Business Rules Built In
- **Two-Wheeler:** ₹3,500 (`10 × 30 min`)
- **Car Learner:** ₹7,500 (`20 × 45 min`)
- **Car + Licence:** ₹10,500 (`20 × 45 min` + RTO support)
- **Refresher:** ₹700 per hour
- **Extra lesson:** ₹450
- **Operating hours:** 6:00 AM – 8:00 PM IST
- **Options:** Home pick-up (Pune areas) and Woman instructor preference
- **Cancellation rule:** Cancelling or moving a lesson **less than 3 hours** before start displays a triangular `CAUTION` road sign warning and still uses 1 lesson credit
- **Conflict detection:** Overlapping vehicle/instructor slots show an octagon `STOP` road sign alert with a **one-tap suggested free slot**

---

## Screens by Role

| Role | Route | Features |
| --- | --- | --- |
| Auth | `/login` | JWT login form + quick demo role entry + Pune course strip |
| Learner | `/learner` | Winding SVG road (7 milestones, vehicle sits on current stage, tap to inspect), Next Lesson pass, lessons progress bar |
| Learner | `/learner/schedule` | Book/move lessons (6 AM – 8 PM), home pick-up, woman instructor, conflict & 3-hr alerts |
| Learner | `/learner/mock-test` | 12 Indian RTO road-sign quiz with custom SVGs, instant explanations, pass/fail & attempt history |
| Learner | `/learner/bills` | Paid/due summary, GST invoice preview & PDF print |
| Office | `/office/schedule` | Horizontal road-lane grid (`Vehicles` / `Instructors` toggle, MH-12/14 number plates, live red `NOW` line) + vertical mobile timeline |
| Office | `/office/enquiries` | Pipeline board (`New` → `Trial Drive` → `Follow-up` → `Enrolled`), add lead modal, one-tap advance |
| Office | `/office/enroll` | Digital admission form, document upload (Aadhaar, Photo, Form 1A), touch/mouse **e-signature pad**, auto GST invoice |
| Office | `/office/learners` | Live search & filters, history & skill ratings modal |
| Office | `/office/licences` | MH-12 / MH-14 RTO tracker from LL Pending → Dispatched |
| Office | `/office/vehicles` | Number-plate cards with health light (`Road ready` / `Service soon` / `Needs fix`) & live Breakdown alerts |
| Office | `/office/fees` | Collected/due/overdue summary, Mark Paid, Extra ₹450 lesson billing, printable GST invoice |
| Instructor | `/instructor` | Today's lessons, Start/Done buttons, prominent red **Breakdown Button** |
| Instructor | `/instructor/notes` | 6 large semicircular **one-thumb SVG gauge dials** (`-10` / slider / `+10`), quick tags, notes |
| Parent | `/parent` | Read-only winding road, skill ratings, next lesson |
| Parent | `/parent/payments` | Read-only bills & GST invoice viewer |
| Owner | `/owner` | Plain answers first (**Earned**, **Still Due**, **At Risk**), inline SVG chart, breakdown alerts, Office quick links |
| Owner | `/owner/reports` | **Today / Week / Month** reports with working **Export CSV** and **Export PDF** |
| Owner | `/owner/settings` | Branch details, GSTIN, timings, cancel window, course prices |

---

## REST API Endpoints Expected from Spring Boot Backend

Base URL: `${VITE_API_URL}` (e.g. `http://localhost:8080/api/v1`)  
All endpoints except `/auth/login` require `Authorization: Bearer <JWT>`.

### Auth
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/login` | Body: `{ email, password }`. Returns `{ token, user }` (role: `learner`, `office`, `instructor`, `parent`, `owner`). |
| `GET` | `/auth/me` | Returns current authenticated user profile. |

### Learners & Enrollment
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/learners` | Full learner directory (Office/Owner). |
| `GET` | `/learners/{learnerId}/dashboard` | Learner profile, 7-stage milestone data, skills, assigned instructor, and upcoming lessons. |
| `POST` | `/enrollments` | Create learner, store uploaded docs & base64 e-signature, and optionally create initial GST invoice. |

### Schedule & Lessons
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/schedule?date=YYYY-MM-DD` | Returns `{ date, lessons, vehicles, instructors, learners }` for 6 AM – 8 PM IST. |
| `POST` | `/lessons` | Book a lesson. Return `409 Conflict` with `{ message, suggestedTime }` if vehicle/instructor slot clashes. |
| `PATCH` | `/lessons/{lessonId}` | Reschedule/edit lesson. Returns `{ lesson, penaltyApplied }` (true if < 3 hrs before start). |
| `DELETE` | `/lessons/{lessonId}` | Cancel lesson. Returns `{ cancelledId, penaltyApplied }`. |
| `PATCH` | `/lessons/{lessonId}/status` | Update status (`scheduled`, `in_progress`, `completed`, `cancelled`). |

### Instructor & Skill Notes
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/instructors/{instructorId}/today` | Today's ordered lessons, vehicle plates, and learner details for instructor route. |
| `POST` | `/lesson-notes` | Save skill gauge ratings (`steering`, `clutch`, `braking`, `traffic`, `parking`, `slopes`), tags, and note. |

### Enquiries, Licences, Vehicles & Breakdowns
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/enquiries` | List all enquiry pipeline leads. |
| `POST` | `/enquiries` | Create new lead. |
| `PATCH` | `/enquiries/{id}` | Update pipeline stage (`new`, `trial`, `followup`, `enrolled`). |
| `GET` | `/licences` | List RTO licence tracking records (`MH-12` / `MH-14`). |
| `PATCH` | `/licences/{id}` | Advance stage (`ll_pending`, `ll_applied`, `ll_active`, `rto_booked`, `passed`, `dispatched`). |
| `GET` | `/vehicles` | Returns `{ vehicles, instructors, breakdowns }`. |
| `PATCH` | `/vehicles/{vehicleId}` | Update health status (`good`, `service_soon`, `issue`) and `healthNote`. |
| `POST` | `/breakdowns` | Instructor breakdown report — creates alert and sets vehicle health to `issue`. |
| `PATCH` | `/breakdowns/{id}/resolve` | Mark breakdown resolved and restore vehicle to `good`. |

### Invoices, Reports & Settings
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/invoices?learnerId=...` | List all GST invoices (or filter by `learnerId` for Learner/Parent). |
| `POST` | `/invoices` | Record payment or extra lesson (₹450) and compute CGST 9% + SGST 9%. |
| `PATCH` | `/invoices/{invoiceId}/pay` | Mark due/overdue invoice as paid (`{ method }`). |
| `GET` | `/reports?period=today\|week\|month` | Returns earned, due, atRisk, series, rows, passRate, overdueCount, and activeBreakdowns. |
| `GET` | `/settings` | Fetch school configuration (GSTIN, hours, penalty window, course fees). |
| `PUT` | `/settings` | Update school configuration (Owner only). |
