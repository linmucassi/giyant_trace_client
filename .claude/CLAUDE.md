# GiyantTrace Client — Claude Instructions

## Project Overview

GiyantTrace is a real-time process/job status tracking SaaS for service businesses (auto repair, electronics, logistics, etc.). This is the **Next.js 15 frontend client**.

Backend REST API runs at `NEXT_PUBLIC_API_URL/api/v1` (default: `http://localhost:3001/api/v1`).

## Tech Stack

- **Next.js 15** — App Router, no Pages Router
- **React 18** + **TypeScript** (strict mode)
- **Tailwind CSS** — all styling (no CSS modules, no styled-components)
- **Zustand** — auth state only (`src/store/auth.ts`), persisted to localStorage as `giyant-auth`
- **TanStack React Query** — all server state / data fetching
- **Axios** — HTTP client (`src/lib/api.ts`), two instances: `api` (auth) and `publicApi` (no auth)
- **React Hook Form** + **Zod** — all forms and validation
- **Sonner** — toast notifications (`toast.success(...)`, `toast.error(...)`)
- **Lucide React** — icons
- **Vitest** + **@testing-library/react** — unit tests

## File & Folder Conventions

```
src/app/
├── page.tsx                    → Landing/marketing page (public)
├── (auth)/                     → Login, register — no dashboard layout
├── (dashboard)/                → Protected pages behind AuthGuard + sidebar layout
│   └── layout.tsx              → Wraps with AuthGuard + DashboardSidebar + DashboardHeader
└── track/[token]/              → Public client tracking page
```

- Route groups `(auth)` and `(dashboard)` are layout boundaries — don't add pages to wrong group
- New dashboard pages go under `src/app/(dashboard)/`
- New shared components go under `src/components/`
- Keep page logic in the page file if it's page-specific; extract to `src/components/` only if reused

## API Response Format

All authenticated API responses are wrapped:
```json
{ "data": { ... } }
```

List endpoints:
```typescript
// Single item
api.get('/processes/123').then(r => r.data.data)  // returns Process

// List
api.get('/processes').then(r => r.data)  // returns { data: Process[] }
// Access as: const items = data?.data ?? []
```

Auth responses (login/register):
```typescript
r.data.data.user        // User object
r.data.data.tokens.accessToken  // JWT token
```

## Coding Patterns

### Data fetching (useQuery)
```typescript
const { data, isLoading } = useQuery<{ data: Item[] }>({
  queryKey: ['items'],
  queryFn: () => api.get('/items').then(r => r.data),
})
const items = data?.data ?? []
```

### Mutations (useMutation)
```typescript
const mutation = useMutation({
  mutationFn: (payload) => api.post('/items', payload),
  onSuccess: () => {
    qc.invalidateQueries({ queryKey: ['items'] })
    toast.success('Done')
  },
  onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed'),
})
```

### Forms (React Hook Form + Zod)
```typescript
const schema = z.object({ name: z.string().min(1, 'Required') })
type FormData = z.infer<typeof schema>

const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
  resolver: zodResolver(schema),
})
```

### Standard input class
```
className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
```

### Standard button classes
```
// Primary
className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"

// Secondary / outline
className="border px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
```

### Status colors (process status)
```typescript
const statusColors = {
  active: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  on_hold: 'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-700',
}
```

## Auth & Route Protection

- `AuthGuard` (`src/components/auth-guard.tsx`) wraps all dashboard routes via `(dashboard)/layout.tsx`
- Token is read from Zustand store: `useAuthStore.getState().token`
- API interceptor auto-injects Bearer token and redirects to `/login` on 401
- The landing page (`src/app/page.tsx`) redirects authenticated users to `/dashboard`

## Always Do This When Making Changes

1. **Update `docs/development_roadmap.md`** — mark tasks as Done, adjust status
2. **Update `docs/api-client.md`** — if new API endpoints are used
3. **Update `docs/data-models.md`** — if new types/interfaces are introduced
4. Keep `docs/architecture.md` accurate if structure changes

## Navigation

Sidebar nav items are defined in `src/components/layout/sidebar.tsx`. When adding new dashboard pages, add the route there.

## Do Not

- Do not use CSS modules or inline `style` objects (use Tailwind classes)
- Do not add Redux or other state libraries
- Do not use `fetch` directly — use the `api` or `publicApi` Axios instances
- Do not add dependencies without checking if an existing one covers the need
- Do not skip form validation — all user inputs must go through Zod schemas
- Do not put secrets in `NEXT_PUBLIC_*` variables
