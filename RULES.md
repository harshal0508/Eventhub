# Project Rules

## Workflow
- Strict TDD: write failing tests first, then stop and wait for confirmation/commit.
- Implement only the minimum code needed to pass. Never edit or delete tests to make them pass.
- Refactor only when all tests are green.

## Architecture
- Backend layering: routes -> controllers -> services -> repositories.
- Controllers handle HTTP only. Business rules live in services. DB access lives in repositories.
- Validate all input with zod. Return errors in one consistent JSON shape:
  { "error": { "code": "...", "message": "..." } }

## Code quality
- TypeScript strict mode. Clear names. Comment the "why", not the "what".
- No hard-coded secrets. Read config from environment variables.

## Commits
- Conventional commits: test:, feat:, refactor:, chore:, docs:.
- Every AI-assisted commit ends with two blank lines and:
  Co-authored-by: Antigravity (Gemini) <AI@users.noreply.github.com>

## Database
- Tests use a real PostgreSQL test database (never in-memory).
- Booking and cancellation run in transactions with atomic conditional updates.
