# GiyantTrace Client — Architecture

## Overview

The GiyantTrace client is a **Next.js 15 App Router** application. It connects to a REST API backend and renders a multi-tenant SaaS dashboard for managing service processes, clients, and templates.

```
Browser
  └── Next.js 15 (App Router)
        ├── (auth)/          → Public login/register pages
        ├── (dashboard)/     → Protected pages (AuthGuard + layout)
        └── track/[token]/   → Public client-facing tracking page

Next.js Client ←→ Backend REST API (http://localhost:3001/api/v1)
                       ├── /auth/*
                       ├── /processes/*
                       ├── /clients/*
                       ├── /templates/*
                       ├── /analytics/*
                       └── /public/track/*  (no auth)
```

---

## Route Architecture

Next.js 15 App Router with **route groups** for layout isolation:

```
src/app/
├── page.tsx                    → Redirects / → /dashboard
├── layout.tsx                  → Root layout: Providers + Toaster
│
├── (auth)/                     → Public, no dashboard layout
│   ├── login/page.tsx
│   └── register/page.tsx
│
├── (dashboard)/                → Protected, wraps with sidebar + header
│   ├── layout.tsx              → AuthGuard + DashboardLayout
│   ├── dashboard/page.tsx
│   ├── processes/page.tsx
│   ├── processes/[id]/page.tsx
│   ├── clients/page.tsx
│   └── templates/page.tsx
│
└── track/[token]/page.tsx      → Public client tracking (no auth)
```

### Route Protection Flow

```
User visits /dashboard
  → (dashboard)/layout.tsx
    → AuthGuard checks Zustand store for token
      → No token: redirect('/login')
      → Token present: render children
```

---

## State Management

Two complementary layers:

### Zustand — Auth State (`src/store/auth.ts`)

Persisted to `localStorage` under key `giyant-auth`.

```typescript
interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
}
```

Used for:
- Knowing if the user is authenticated
- Injecting the Bearer token into API requests
- User display (name, role) in the header

### React Query — Server State (`src/components/providers.tsx`)

Configured with `staleTime: 60s`, `retry: 1`.

Used for all data fetching (processes, clients, templates, analytics). Provides:
- Automatic background refetching
- Optimistic update hooks
- Request deduplication

---

## API Layer (`src/lib/api.ts`)

Two Axios instances:

### `api` — Authenticated

- Base URL: `{NEXT_PUBLIC_API_URL}/api/v1`
- **Request interceptor:** Reads token from Zustand store, adds `Authorization: Bearer {token}` header
- **Response interceptor:** On 401 → calls `logout()` + redirects to `/login`

### `publicApi` — No Auth

- Base URL: `{NEXT_PUBLIC_API_URL}/api/v1/public`
- No interceptors
- Used only by the public tracking page

---

## Component Structure

```
src/components/
├── layout/
│   ├── sidebar.tsx          Navigation links (Dashboard, Processes, Clients, Templates, Analytics, Settings)
│   └── header.tsx           User display + logout button
├── tracking/
│   └── public-tracking-view.tsx   Full public tracking UI (timeline, feedback form)
├── auth-guard.tsx           Route protection HOC
└── providers.tsx            React Query QueryClientProvider
```

---

## Data Flow (Example: Process Detail)

```
ProcessDetailPage
  → useQuery(['process', id], () => api.get(`/processes/${id}`))
    → Axios adds Authorization header
    → Backend returns Process with stages + updates
  → Renders stage timeline, progress bar, update list

User clicks "Advance Stage"
  → useMutation(() => api.post(`/processes/${id}/advance`))
    → On success: invalidateQueries(['process', id])
    → React Query refetches, UI updates
```

---

## Environment Configuration

| Variable | Purpose | Default |
|----------|---------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3001` |
| `NEXT_PUBLIC_APP_URL` | Frontend app URL | `http://localhost:3000` |

`NEXT_PUBLIC_` prefix exposes variables to the browser bundle.

---

## Testing Architecture

```
tests/
├── setup.ts                  Mocks: next/navigation, next/font/google, jest-dom
└── unit/
    ├── store/auth.test.ts
    ├── lib/utils.test.ts
    └── components/
        ├── auth-guard.test.tsx
        └── tracking/public-tracking-view.test.tsx
```

Runner: **Vitest** with jsdom environment.  
Coverage: v8 provider, reports to `coverage/` (text + LCOV).

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Next.js App Router over Pages Router | Future-proof, co-located layouts, server components ready |
| Zustand over Redux | Minimal boilerplate, sufficient for auth-only global state |
| React Query over SWR | More mature mutation API, devtools, cache invalidation control |
| Axios over fetch | Interceptors for auth injection and 401 handling |
| Vitest over Jest | Faster with Vite ecosystem, native ESM support |
| Zod for validation | TypeScript-first, composable schemas, works with React Hook Form |

---

## Planned Additions

- WebSocket client for real-time stage updates (Socket.IO or native WS)
- Error boundary components at route segment level
- Loading skeleton components (replace text "Loading...")
- Playwright for end-to-end tests
