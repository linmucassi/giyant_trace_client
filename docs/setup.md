# GiyantTrace Client — Development Setup

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+ (bundled with Node.js)
- Access to a running GiyantTrace backend (see backend repo)

---

## Quick Start

```bash
# 1. Clone the repository
git clone <repo-url>
cd giyant_trace_client

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your values (see Environment Variables below)

# 4. Start the development server
npm run dev
```

App runs at **http://localhost:3000**

---

## Environment Variables

Create `.env.local` in the project root:

```env
# URL of the backend API server (no trailing slash)
NEXT_PUBLIC_API_URL=http://localhost:3001

# URL of this frontend app (used for self-referencing links)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Variables prefixed with `NEXT_PUBLIC_` are bundled into the browser. Do not put secrets here.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server on port 3000 with hot reload |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build on port 3000 |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript compiler (no emit) |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:coverage` | Run unit tests and generate coverage report |

---

## Project Structure

```
src/
├── app/            Next.js App Router pages and layouts
├── components/     Reusable React components
├── lib/            Axios API instances and utilities
└── store/          Zustand state stores

tests/
├── setup.ts        Global test setup and mocks
└── unit/           Unit test files (mirrors src/ structure)

docs/               Project documentation (you are here)
```

See [architecture.md](./architecture.md) for a detailed breakdown.

---

## Running Tests

```bash
# Run all unit tests
npm test

# Run in watch mode (re-runs on file change)
npm run test:watch

# Generate coverage report (output in ./coverage/)
npm run test:coverage
```

Tests use **Vitest** with **jsdom** and **@testing-library/react**.

---

## Code Quality Checks

Run these before committing:

```bash
npm run lint          # ESLint
npm run type-check    # TypeScript
npm test              # Unit tests
```

---

## Connecting to the Backend

The client expects the backend API at `NEXT_PUBLIC_API_URL/api/v1`.

Endpoints used:
- `POST /auth/login`
- `POST /auth/register`
- `GET /processes`
- `GET /processes/:id`
- `POST /processes/:id/advance`
- `POST /processes/:id/updates`
- `GET /clients`
- `GET /templates`
- `GET /analytics/overview`
- `GET /public/track/:token`
- `POST /public/track/:token/feedback`

See [api-client.md](./api-client.md) for full request/response shapes.

---

## Common Issues

### "Network Error" on API calls
Ensure the backend is running at the URL configured in `NEXT_PUBLIC_API_URL`.

### Logged out unexpectedly
The client auto-logs out when the backend returns a `401`. Check that:
- The backend is running
- The token has not expired
- The `NEXT_PUBLIC_API_URL` points to the correct backend

### Port conflict on `npm run dev`
Next.js is configured to run on port **3000**. If something else is using 3000, either stop the other process or update the `dev` script in `package.json`.

### Type errors after pulling new code
Run `npm install` to pick up any new dependencies, then `npm run type-check`.
