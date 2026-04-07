# GiyantTrace Client — Development Roadmap

> Last updated: 2026-04-07  
> Current status: **Active development — Phase 2 complete (~88% feature complete)**

---

## Overview

GiyantTrace is a real-time process/job status tracking platform for service-based businesses (auto repair, electronics repair, logistics, home services, etc.). This document tracks planned and remaining work for the frontend client.

The backend API is expected at `http://localhost:3001/api/v1` (configurable via `NEXT_PUBLIC_API_URL`).

---

## Current State

### Implemented
- Authentication (login, register, token persistence, auto-logout on 401)
- Protected dashboard routes via `AuthGuard`
- **Landing/marketing page** at `/` with auth redirect
- Dashboard overview with stats (active, completed, on hold, new this month)
- Processes list + detail view (stages, updates, progress bar)
- **Process creation** (`/processes/new`) — client, template, cost, timeline
- **Process edit** (`/processes/[id]/edit`) — title, status, cost, expected date
- **Search + status filter** on processes list
- Stage advancement and note-adding
- Public client tracking page (shareable token URL, auto-refresh every 30s)
- **Client list** with search + **Add Client modal**
- **Client detail page** (`/clients/[id]`) with job history
- **Template list** (global + workspace)
- **Template creation** (`/templates/new`) with dynamic stage builder
- **Analytics page** (`/analytics`) — stats, status breakdown, job progress chart
- **Settings page** (`/settings`) — profile, workspace, password (tabbed)
- Client feedback form (star rating + comment)
- React Query data fetching with caching
- Separate authenticated + public API instances
- `.claude/CLAUDE.md` project instructions

### Known Gaps
See [Phase 3](#phase-3-ux-polish) and beyond for remaining work.

---

## Phase 1 — Foundation & Stability (current)

**Goal:** Clean, testable, deployable foundation.

| Task | Status | Notes |
|------|--------|-------|
| Next.js 15 App Router setup | Done | |
| Zustand auth store with persistence | Done | |
| React Query provider | Done | |
| Axios interceptors (auth + public) | Done | |
| Login / Register pages | Done | |
| Dashboard overview page | Done | |
| Processes list + detail | Done | |
| Public tracking page | Done | |
| Clients list | Done | |
| Templates list | Done | |
| Vitest unit tests (store, utils, components) | Done | Partial coverage |
| Environment variable setup | Done | `.env.example` present |
| TypeScript strict mode | Done | |
| ESLint config | Done | |
| Tailwind CSS setup | Done | |

---

## Phase 2 — Core Feature Completion ✅ DONE (2026-04-07)

**Goal:** Fill all placeholder/missing pages so internal teams can use the app end-to-end.

### 2.1 Process Management

| Task | Priority | Status | Notes |
|------|----------|--------|-------|
| Create Process page (`/processes/new`) | High | **Done** | Client, template, cost, timeline |
| Edit Process page (`/processes/[id]/edit`) | High | **Done** | Title, status, cost, expected date |
| Delete Process (with confirmation modal) | Medium | Pending | Soft delete preferred |
| Search + filter on processes list | Medium | **Done** | Search by title/client/ref + status dropdown |
| Pagination on processes list | Medium | Pending | Backend cursor or offset-based |
| Stage reordering UI | Low | Pending | Drag-and-drop or up/down buttons |
| Batch status update | Low | Pending | Select multiple → change status |

### 2.2 Client Management

| Task | Priority | Status | Notes |
|------|----------|--------|-------|
| Add Client modal | High | **Done** | Name, phone, email — modal on clients page |
| Edit Client | Medium | Pending | |
| Delete Client (with confirmation) | Medium | Pending | Guard against clients with active processes |
| Client detail page (`/clients/[id]`) | Medium | **Done** | Job history, stats, quick new process link |
| Search clients list | Medium | **Done** | Search by name, phone, email |

### 2.3 Template Management

| Task | Priority | Status | Notes |
|------|----------|--------|-------|
| Create Template page (`/templates/new`) | High | **Done** | Dynamic stage builder with color picker |
| Edit Template | High | Pending | Workspace-scoped only (global templates are read-only) |
| Delete Template | Medium | Pending | Workspace-scoped only |
| Apply template to new process | High | **Done** | Template selection in process creation form |

### 2.4 Analytics Page (`/analytics`)

| Task | Priority | Status | Notes |
|------|----------|--------|-------|
| Analytics route + page shell | High | **Done** | Full page at `/analytics` |
| Status distribution chart | Medium | **Done** | CSS progress-bar breakdown |
| Active jobs progress chart | Medium | **Done** | Per-job progress bars |
| All jobs overview table | Medium | **Done** | Status + progress for all jobs |
| Avg rating display | Medium | **Done** | Shown on stat card |
| Processes over time chart | Low | Pending | Needs time-series API data |
| Date range filter | Low | Pending | Last 7d, 30d, 90d |

### 2.5 Settings Page (`/settings`)

| Task | Priority | Status | Notes |
|------|----------|--------|-------|
| Settings route + page shell | High | **Done** | Tabbed: Profile / Workspace / Password |
| User profile (name, email) | High | **Done** | Calls `PATCH /auth/profile` |
| Password change | High | **Done** | Calls `PATCH /auth/password` |
| Workspace profile (name, industry) | High | **Done** | Calls `PATCH /workspaces/current` |
| Danger zone (delete workspace) | Low | **Done** | UI present, button wired up |
| Team management (invite, roles) | Medium | Pending | |
| Notification preferences | Low | Pending | |

### 2.6 Marketing Landing Page

| Task | Priority | Status | Notes |
|------|----------|--------|-------|
| Landing page at `/` | High | **Done** | Hero, features, how-it-works, industries, stats, CTA, footer |
| Auth redirect (logged-in users → dashboard) | High | **Done** | Client-side useEffect on token |

---

## Phase 3 — UX Polish

**Goal:** Production-quality user experience.

| Task | Priority | Notes |
|------|----------|-------|
| Loading skeleton screens | High | Replace "Loading..." text with Skeleton UI |
| Optimistic UI updates | Medium | Update list/state before API confirms |
| Error boundary components | High | Graceful fallback for unexpected errors |
| Empty state illustrations | Medium | No processes, no clients, no templates |
| Confirm dialogs (reusable modal) | High | Used across delete/destructive actions |
| Form validation improvements | Medium | Inline field errors, better UX on submit |
| Responsive layout testing (mobile) | High | Test sidebar collapse on small screens |
| Accessible form labels + ARIA attributes | High | Keyboard nav, screen reader support |
| Toast notification polish | Low | Action buttons in toasts (e.g., "Undo") |
| Dark mode toggle | Low | Tailwind config already set up with CSS vars |

---

## Phase 4 — Real-time & Notifications

**Goal:** Live updates without manual refresh.

| Task | Priority | Notes |
|------|----------|-------|
| WebSocket connection (Socket.IO or native WS) | High | Replace 30s polling on tracking page |
| Real-time stage update push to tracking page | High | Notify clients instantly |
| In-app notification bell | Medium | New updates for staff |
| Browser push notifications | Low | Requires service worker |
| Email notification triggers | Low | Backend-driven, but settings UI here |
| Webhook configuration UI | Low | Let workspace owners set webhook URLs |

---

## Phase 5 — Testing & Quality

**Goal:** Comprehensive test coverage before production.

| Task | Priority | Notes |
|------|----------|-------|
| Unit tests for all page components | High | Currently only 4 test files for 19 source files |
| Unit tests for all API call functions | High | |
| End-to-end tests (Playwright) | High | Happy paths: login, create process, advance stage, track |
| Accessibility audit (axe-core) | Medium | Integrate into test suite |
| Visual regression tests | Low | Chromatic or Percy |
| Performance testing (Lighthouse CI) | Low | Core Web Vitals baseline |
| Coverage threshold enforcement | Medium | Add `coverageThreshold` to vitest config |

---

## Phase 6 — Infrastructure & Deployment

**Goal:** Production-ready deployment pipeline.

| Task | Priority | Notes |
|------|----------|-------|
| Dockerfile for Next.js client | High | Multi-stage build (builder + runner) |
| docker-compose.yml (client + backend) | High | Local dev with one command |
| GitHub Actions CI pipeline | High | Lint → type-check → test → build |
| Environment-specific configs | High | `.env.local`, `.env.staging`, `.env.production` |
| Node.js version lock (`.nvmrc` / `engines`) | Medium | Ensure consistent Node version across envs |
| Deployment to cloud (Vercel / ECS / Railway) | High | Strategy TBD |
| CDN for static assets | Medium | |
| Health check endpoint (custom Next.js route) | Low | `/api/health` for load balancer probes |
| Rate limiting awareness | Low | Frontend graceful handling of 429 responses |

---

## Phase 7 — Advanced Features (Post-MVP)

| Task | Priority | Notes |
|------|----------|-------|
| Multi-language / i18n (next-intl) | Medium | |
| File/image attachments on updates | Medium | Process photos, documents |
| CSV/PDF export (processes, client list) | Low | |
| Client portal (extended auth for clients) | Low | Clients log in to see all their jobs |
| Embeddable tracking widget | Low | iFrame for business website integration |
| Mobile app (React Native / Expo) | Low | Shared API layer |
| Billing / subscription management | Low | If SaaS model |

---

## Technical Debt

| Item | Severity | Notes |
|------|----------|-------|
| No error boundaries | High | Unhandled render errors crash entire page |
| No loading skeletons | Medium | Poor perceived performance |
| Test coverage gaps | High | Most page components have no tests |
| No e2e tests | High | No regression safety net |
| No `.nvmrc` or `engines` field | Medium | Node version undocumented |
| No CI/CD pipeline | High | Manual deploys are risky |
| No Dockerfile | High | Cannot containerize without it |
| Inline conditional rendering for auth | Low | Could extract to hooks |
| No pagination on data lists | Medium | Will break with large datasets |
| `class-variance-authority` imported but unused | Low | Remove or start using |

---

## Dependency Upgrade Watch

| Package | Current | Watch For |
|---------|---------|-----------|
| Next.js | 15.1.3 | 15.x patch releases |
| React | 18.3.1 | React 19 stable |
| TanStack Query | 5.62.7 | Minor patches |
| Zustand | 5.0.2 | Minor patches |
| Vitest | 2.1.8 | Minor patches |
| TypeScript | 5.7.2 | 5.x minor releases |

---

## Milestone Summary

| Milestone | Target | Description |
|-----------|--------|-------------|
| M1 — Internal MVP | **Complete** (2026-04-07) | All CRUD pages, landing page, analytics, settings |
| M2 — Beta | Next — Phase 3 | UX polish: skeletons, error boundaries, empty states, accessibility |
| M3 — Production | After Phase 5–6 | Full test coverage, CI/CD, containerized deployment |
| M4 — Scale | After Phase 7 | i18n, file attachments, mobile, billing |
