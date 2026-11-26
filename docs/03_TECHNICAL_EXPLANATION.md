# 03 — Technical Explanation & Learning Journal

**Audience:** Project owner / learner / technical interviewer.  
**Purpose:** Explain the real codebase in plain language, including why it exists, how data moves and how to debug it.  
**Rule:** Describes implemented, tested code.

---

## 1. Current implementation status

The core MVP and Task 2 enhancements of **NearMe Clinic** are fully implemented and tested:
- **Frontend:** Next.js 16 + React 19 + Tailwind v4 with responsive header, clinic search, AI assistant panel, multi-step booking modal, and dedicated `/track` appointment status tracking page.
- **Backend:** Node.js + Express + TypeScript + Mongoose + Zod with Gemini 2.5 Flash AI integration, secure `NMC-XXXX-XXXX` booking reference generation, public rate-limited tracking API with strict PII exclusion, and automated tests.
- **Database:** Live MongoDB Atlas cluster (`nearme-clinic-cluster`) with 10 seeded clinics, tested and verified.

---

## 2. Product in plain language

NearMe Clinic is a clinic discovery and appointment booking web application:
1. **Discovery & Geolocation:** Visitors can search clinics either by clicking "📍 Near Me" to find verified clinics near their GPS coordinates (with explicit browser permission), or by manually entering a location (e.g. "Pune", "Mumbai", "Pimpri") or medical specialty (e.g. "Dental", "Eye", "Cardiology"). Clinics are returned sorted nearest first with calculated distance in kilometers.
2. **AI Assistant:** A conversational assistant powered by Google Gemini (model `gemini-3.5-flash-lite`) helps users find clinics. It is strictly grounded in the database and guarded by medical boundary checks (it explicitly refuses to diagnose diseases or prescribe medication, directing users to medical professionals). If the Gemini API experiences high demand (503) or rate limits (429), it automatically falls back to grounded local search without service disruption.
3. **Appointment Booking:** Visitors can select a clinic, choose an offered service, enter their details, review the request, and submit it. The backend persists the request with status `requested` and returns an unguessable booking reference in format `NMC-XXXX-XXXX`.
4. **Booking Tracking:** Patients can check the status of their booking at any time via `/track?ref=NMC-XXXX-XXXX` or by entering their reference manually. Public tracking endpoints never expose patient phone numbers, names, or private notes.
5. **Honest UX:** The interface never falsely claims an appointment is "confirmed" before the clinic actually confirms it.

---

## 3. Architecture walkthrough

```text
Browser (Visitor)
  │
  ▼
Next.js 16 / React 19 UI (Port 3000)
  │
  │ HTTPS JSON Requests (via lib/api.ts)
  ▼
Express API (Port 5000)
  ├── Security Middleware (Helmet, CORS, Rate Limiters)
  ├── Routes & Controllers
  ├── Zod Request Validation (Strict boundary schema check)
  ├── Service & Repository Layer
  │     ├── ClinicRepository (MongoDB query builder)
  │     ├── BookingRepository (Appointment persistence)
  │     └── AIService (Server-side adapter with Gemini / Fallback)
  │
  ▼
MongoDB Atlas / Local MongoDB
  ├── clinics collection (Indexed by city, category, text)
  └── bookings collection (Indexed by clinicId, appointmentDate)
```

### Data Flow for a Booking Request
1. **User input:** User selects clinic "Pimpri Dental Care" and clicks "Book Appointment".
2. **Form entry:** User fills Name, Phone, Service, Date, Notes.
3. **Client-side validation:** `BookingForm.tsx` checks required fields and ensures date is not in the past.
4. **Review stage:** User reviews all details with a clear notice: "This submits a booking request. The clinic will confirm your appointment separately."
5. **API Call:** `postBooking()` sends a POST request with JSON payload to `http://localhost:5000/api/bookings`.
6. **Backend validation:**
   - Zod schema validates clinicId length (24-char hex), phone pattern, date format (YYYY-MM-DD).
   - Controller verifies clinic exists in MongoDB.
   - Controller verifies the requested service is genuinely offered by that clinic.
   - Controller verifies the appointment date is today or future.
7. **Persistence:** `BookingRepository` creates a new `Booking` document with status `'requested'`.
8. **Response & Feedback:** Server returns `201 Created` with `bookingId` and status. UI displays the confirmation with the generated booking ID.

---

## 4. Key Security Controls Implemented

1. **Server-Side AI Secrets:** The AI API key (`GEMINI_API_KEY`) is kept strictly in the backend `.env`. It is never bundled into the client application.
2. **Medical Safety Boundary:** `hasMedicalContent()` inspects incoming chat queries for medical diagnostic or prescription requests, immediately responding with a safe refusal and emergency guidance without making unnecessary AI calls.
3. **No Unrestricted Booking Dump:** The PDF assignment template showed `GET /api/bookings` returning all bookings publicly. In accordance with **ADR-004**, this public route was completely excluded to protect patient privacy.
4. **Rate Limiting:** `express-rate-limit` prevents spam and abuse on `/api/ai/chat` (20 req/min) and `/api/bookings` (10 req/min).
5. **NoSQL Injection Defense:** All MongoDB queries use controlled object mapping and regex sanitization, never passing raw request objects directly into Mongoose filters.

---

## 5. Technical Interview Questions & Answers

### Q1: "Why did you separate the frontend and backend instead of using Next.js API routes?"
**Answer:**
> "We followed **ADR-001** to keep a clear separation of concerns. The backend is a dedicated Express service that encapsulates the database models, rate limiting, and AI provider adapter. This allows independent scaling and deployment (Next.js on Vercel, Express on Render), prevents exposing server secrets to the browser, and keeps our business logic portable."

### Q2: "How did you prevent the AI assistant from hallucinating clinic facts or giving medical advice?"
**Answer:**
> "We used a two-layer defense. First, a deterministic safety filter checks for medical keywords (symptoms, diagnosis, prescriptions) and immediately returns a safe disclaimer directing the user to a doctor or emergency services. Second, the AI is grounded: the backend searches our verified MongoDB clinic database first and provides those exact records as grounding context to the Gemini prompt with strict system instructions to never invent clinics, prices, or credentials."

### Q3: "Why does the booking status default to 'requested' instead of 'confirmed'?"
**Answer:**
> "Under **ADR-003**, we prioritized ethical and accurate software behavior. In real healthcare operations, an automated web form cannot guarantee a doctor's availability without real-time calendar synchronization or clinic acceptance. Claiming 'confirmed' creates false expectations for patients. Our system records the request and informs the user that the clinic will review and confirm it."

### Q4: "What challenging technical issue did you encounter during build and how did you resolve it?"
**Answer:**
> "During backend TypeScript compilation, an upstream DefinitelyTyped bug in `@types/express-serve-static-core@4.19.9` had a syntax typo (`callback?: (+ => void)`) on line 1232 that caused `tsc` to fail. We diagnosed the root cause in `node_modules`, pinned the dependency to exact version `4.19.6` via `npm install --save-dev -E`, documented this in ADR-006, and verified a zero-error clean TypeScript compilation."
