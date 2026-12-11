# EventHub — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js, TypeScript, Express, Prisma, PostgreSQL**, and a **React + Vite + Tailwind CSS** Single Page Application, developed using strict **Test-Driven Development (TDD)** (Red → Green → Refactor).

---

## Features

- **Authentication & RBAC:** JWT-based registration and login (`USER` and `ADMIN` roles), bcrypt password hashing, and route/endpoint guards.
- **Events Management & Search:**
  - Upcoming events dashboard (`GET /api/events`)
  - Multi-filter search by name, venue, category, date range, and price range (`GET /api/events/search`)
  - Admin CRUD for creating, updating, deleting events, and adding seats (`POST /api/events/:id/add-seats`)
  - Unique event code enforcement on both creation and updates
- **Transactional Bookings & Concurrency Safety:**
  - Atomic conditional seat decrement inside a PostgreSQL transaction (`WHERE id = :id AND seats_available >= :n`) to prevent overselling under concurrent requests
  - Price snapshot at booking time (`totalPrice = event.price * tickets`)
  - Self-service cancellation before event start with atomic status guard (`CONFIRMED` → `CANCELLED`) and seat restoration
- **API Documentation:** Interactive Swagger / OpenAPI UI at `/api/docs`.
- **CI Pipeline:** GitHub Actions workflow (`.github/workflows/ci.yml`) running backend tests against a real PostgreSQL 15 service container and frontend Vitest tests on every push/PR.

---

## Architecture

```text
backend/
├── prisma/
│   ├── schema.prisma        # User, Event, Booking models
│   ├── migrations/          # SQL migrations
│   └── seed.ts              # Seeds default admin & sample events
├── src/
│   ├── config/env.ts        # Environment configuration
│   ├── controllers/         # HTTP request/response handling
│   ├── docs/openapi.ts      # OpenAPI 3.0 specification
│   ├── errors/AppError.ts   # Typed application errors
│   ├── middleware/          # JWT auth, adminOnly guard, error handler
│   ├── repositories/        # Prisma data access & atomic transactions
│   ├── routes/              # Express routers
│   ├── services/            # Business rules & domain logic
│   └── validators/          # Zod input schemas
└── tests/                   # Jest + Supertest integration tests (real PostgreSQL)

frontend/
├── src/
│   ├── components/          # EventCard, BookModal, BookingRow, Navbar, ProtectedRoute
│   ├── context/             # AuthContext, ToastContext
│   ├── pages/               # Login, Register, EventsDashboard, MyBookings, AdminPage
│   ├── services/api.ts      # Typed API client with JWT injection
│   └── test/                # Vitest + React Testing Library tests
```

---

## Local Setup

### Prerequisites
- Node.js 20+
- Docker & Docker Compose (or local PostgreSQL 15+)

### 1. Start PostgreSQL
```bash
docker compose up -d
```
This starts PostgreSQL 15 on port `5432` and creates both `ticketing_dev` and `ticketing_test` databases.

### 2. Configure Environment Variables
Copy `.env.example` to `backend/.env` and `frontend/.env` (or use the defaults for local development):
```bash
cp .env.example backend/.env
```
Ensure `frontend/.env` contains:
```env
VITE_API_URL=http://localhost:4000/api
```

### 3. Backend Setup & Seed
```bash
cd backend
npm install
npx prisma generate
npm run migrate
npm run seed
npm run dev
```
The API server runs at `http://localhost:4000` and Swagger UI is available at `http://localhost:4000/api/docs`.

Default seeded admin credentials (from `.env.example`):
- **Email:** `admin.eventhub@gmail.com`
- **Password:** `AdminPassword123!`

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The React SPA runs at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `USER` account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/events` | Authenticated | List all upcoming events |
| `GET` | `/api/events/search` | Authenticated | Search by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets (`{ "tickets": 2 }`) |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats (`{ "seats": 50 }`) |
| `GET` | `/api/bookings/me` | Authenticated | View logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel a confirmed booking before event start |

---

## Running Tests & Coverage Report

### Backend (Jest + Supertest against real PostgreSQL `ticketing_test`)
Ensure `ticketing_test` has migrations applied:
```bash
cd backend
# PowerShell:
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticketing_test?schema=public"; npx prisma migrate deploy
# Bash:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticketing_test?schema=public" npx prisma migrate deploy

npm run test:cov
```

**Backend Test Results:**
- **4 test suites passed, 28 tests passed** (`health.test.ts`, `auth.test.ts`, `events.test.ts`, `bookings.test.ts`)
- **Coverage:** **96.62% Statements**, **98.00% Functions**, **96.62% Lines**
- Full saved report: [`docs/test-report/backend-coverage.txt`](docs/test-report/backend-coverage.txt)

### Frontend (Vitest + React Testing Library)
```bash
cd frontend
npm test
```

**Frontend Test Results:**
- **1 test suite passed, 10 tests passed** (`src/test/app.test.tsx`)
- Covers: `EventCard` Book/Sold Out/Started button states, `BookModal` ticket bounds & total price, `BookingRow` Cancel button visibility, `LoginPage` & `RegisterPage` validation, and `ProtectedRoute` admin guard.
- Full saved report: [`docs/test-report/frontend-tests.txt`](docs/test-report/frontend-tests.txt)

---

## Deployment

- **Backend (Render):** Blueprint provided in [`render.yaml`](render.yaml). Set `CORS_ORIGIN` to your deployed frontend URL and run `npx prisma migrate deploy && npm run seed` on first deploy.
- **Frontend (Vercel):** SPA rewrite config provided in [`frontend/vercel.json`](frontend/vercel.json). Set `VITE_API_URL` to your deployed backend `/api` URL.

---

## My AI Usage

### Tools Used
- **Antigravity (Gemini):** Used as an AI pair-programming assistant inside the IDE for scaffolding, TDD test-first authoring, backend layering, React/Tailwind UI implementation, and debugging.

### How I Used AI
1. **Project Scaffolding & Configuration:** Generated the initial `docker-compose.yml`, TypeScript/Jest/Vitest configurations, and Prisma schema structure.
2. **Strict Red-Green-Refactor TDD:** Instructed the assistant to write failing Jest/Supertest integration tests first for each phase (Auth, Events CRUD/Search, Bookings & Concurrency), verified the red output, and only then implemented the layered `routes -> controllers -> services -> repositories` code to turn tests green.
3. **Concurrency & Transaction Design:** Collaborated on using Prisma `$transaction` with an atomic conditional `updateMany` (`seatsAvailable: { gte: tickets }`) and conditional cancellation (`status: 'CONFIRMED'`) to eliminate race conditions without external locks.
4. **Frontend SPA & Testing:** Generated React + Tailwind components (`EventCard`, `BookModal`, `BookingRow`, `AdminPage`) alongside Vitest + React Testing Library tests.

### Reflection & Manual Verification
- Using strict TDD with AI kept the generated code focused and verifiable: every requirement had a concrete failing test before implementation.
- **Where manual intervention/fixes were needed:**
  - `@types/express@5` types `req.params.id` as `string | string[]`, which caused a TypeScript build error in `event.controller.ts` until explicitly normalized with `String(req.params.id)`.
  - `jest.config.ts` required `ts-node`, so switching to `jest.config.js` kept dependencies lean.
  - `frontend/src/vite-env.d.ts` was added so `tsc -b` recognized `import.meta.env.VITE_API_URL`.
- All AI-assisted commits include the `Co-authored-by` trailer, and full unedited session logs are stored in `prompts/`.
