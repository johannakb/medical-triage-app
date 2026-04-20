# Medical Triage & Booking Application

A fullstack medical triage and booking application where patients answer a short questionnaire to determine their level of care, then book an available appointment slot.

---

## Tech Stack

### Frontend
- **React 19 + TypeScript** — component-based SPA with strong typing
- **Vite** — fast dev server and build tool
- **Tailwind CSS** — utility-first styling for rapid, responsive UI development
- **Google Fonts (DM Serif Display + DM Sans)** — chosen for a clean, trustworthy medical aesthetic

### Backend
- **Java 21 + Spring Boot 3.2** — industry-standard Java web framework with minimal boilerplate
- **Maven** — dependency management and build tool
- **JUnit 5 + AssertJ** — expressive unit testing

### Why these choices?
Spring Boot was chosen as it is the de facto standard for Java REST APIs, with excellent built-in support for validation, error handling, and CORS configuration. React with TypeScript was chosen for the frontend to ensure type safety across the component tree and API boundaries. Tailwind CSS keeps styling co-located with components and makes responsive design straightforward.

---

## Project Structure

```
/
├── triage-backend/     # Spring Boot REST API
└── triage-frontend/    # React + TypeScript SPA
```

---

## Running the Backend

### Prerequisites
- Java 21 ([adoptium.net](https://adoptium.net))
- Maven 3.9+ ([maven.apache.org](https://maven.apache.org))

### Steps

```bash
cd triage-backend
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

---

## Running the Frontend

### Prerequisites
- Node.js 18+ ([nodejs.org](https://nodejs.org))

### Steps

```bash
cd triage-frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

> **Note:** The backend must be running for the questionnaire flow to work.

---

## Running the Tests

### Backend tests

```bash
cd triage-backend
mvn test
```

This runs 27 unit tests covering:
- Clinician availability logic (break windows, work hour limits, start times)
- Slot availability across the full day
- Daily slot generation (past filtering, 15-min intervals, clinic hour boundaries)
- Full 3-day slot window generation
- Assessment recommendation logic (all score ranges)

---

## API Reference

### `POST /assessment`

Accepts the patient's total score and returns a care recommendation and available booking slots.

**Request:**
```json
{ "score": 11 }
```

**Response:**
```json
{
  "recommendation": "Nurse",
  "availableSlots": [
    "2026-04-19T09:00:00",
    "2026-04-19T09:15:00"
  ]
}
```

### `POST /booking`

Confirms a booking for a selected slot.

**Request:**
```json
{
  "slot": "2026-04-19T09:15:00",
  "recommendation": "Nurse"
}
```

**Response:**
```json
{
  "confirmationId": "a1b2c3d4",
  "slot": "2026-04-19T09:15:00",
  "recommendation": "Nurse"
}
```

---

## Scheduling Assumptions

- **4 clinicians** with staggered start times: `08:00`, `08:00`, `09:00`, `10:00`
  - Staggering ensures break periods are spread throughout the day, maximising slot availability
- Clinic operating window: **08:00–18:00** local time
- Each clinician works a maximum of **8 hours/day**
- Each clinician takes a **1-hour break exactly 4 hours** after their start time
- A slot is available if **at least one clinician** is not on break and has not exceeded their 8-hour limit
- Slots span from **now** (no past slots) through **end of today + 3 days**
- Slots are **15-minute intervals**

**Example break windows:**
| Clinician start | Break window | Work ends |
|---|---|---|
| 08:00 | 12:00–13:00 | 16:00 |
| 08:00 | 12:00–13:00 | 16:00 |
| 09:00 | 13:00–14:00 | 17:00 |
| 10:00 | 14:00–15:00 | 18:00 |

---

## Trade-offs & Decisions

- **No database** — booking state is held in-memory as specified. In a real application this would be a persistent store (e.g. PostgreSQL).
- **No authentication** — mock auth was listed as a nice-to-have; given time constraints, focus was placed on the core flow and scheduling logic instead.
- **Slot volume** — the results page displays the first 24 available slots grouped by date to avoid overwhelming the user, while still showing meaningful choice.
- **CORS** — configured to allow `localhost:5173` (dev) and `localhost:4173` (preview) origins. In production this would be locked to the deployed frontend domain.

---

## What I Would Improve Given More Time

- **Authentication** — add a real login flow with JWT tokens rather than mock auth
- **Database** — persist bookings with PostgreSQL + Spring Data JPA
- **Prevent double-booking** — track which slots are already taken and exclude them from available slots
- **Frontend tests** — add Vitest + React Testing Library tests for the questionnaire flow and state management
- **Accessibility** — add full ARIA labels, keyboard navigation, and focus management between questions
- **Animations** — the question transitions use CSS animations; Motion (Framer Motion) would give more control over enter/exit states
- **Error boundaries** — add React error boundaries to gracefully handle unexpected runtime errors
- **CI/CD** — add a GitHub Actions workflow to run tests on every push
