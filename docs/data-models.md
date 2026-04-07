# GiyantTrace Client — Data Models

TypeScript types used across the application. These reflect the API response shapes consumed by the client.

---

## User

```typescript
interface User {
  id: string
  name: string
  email: string
  role: string          // e.g. "owner", "staff"
  workspaceId?: string
}
```

Stored in the Zustand auth store (`src/store/auth.ts`) after login/register.

---

## Process

The core domain object representing a service job.

```typescript
interface Process {
  id: string
  title: string
  referenceNumber: string
  status: ProcessStatus
  progressPercentage: number    // 0–100
  trackingToken: string         // Used to generate public tracking URL
  client: ClientSummary
  stages: Stage[]
  totalCost?: string            // Decimal string e.g. "150.00"
  currency: string              // ISO 4217 e.g. "USD"
  expectedCompletionAt?: string // ISO 8601 datetime
  createdAt: string             // ISO 8601 datetime
}

type ProcessStatus = 'active' | 'completed' | 'on_hold' | 'cancelled'
```

---

## Stage

A step within a process workflow.

```typescript
interface Stage {
  id: string
  name: string
  status: StageStatus
  order: number           // 1-based display order
  completedAt?: string    // ISO 8601, null if not yet completed
  updates: Update[]
}

type StageStatus = 'pending' | 'active' | 'completed' | 'skipped'
```

---

## Update (Note)

A log entry attached to a stage.

```typescript
interface Update {
  id: string
  content: string
  isClientVisible: boolean  // false = internal/staff only
  createdAt: string         // ISO 8601 datetime
}
```

---

## Client

A business customer.

```typescript
interface Client {
  id: string
  name: string
  phone?: string
  email?: string
  createdAt: string   // ISO 8601 datetime
}

// Embedded in Process responses (partial shape)
interface ClientSummary {
  id: string
  name: string
  phone?: string
  email?: string
}
```

---

## Template

A reusable process workflow definition.

```typescript
interface Template {
  id: string
  name: string
  industry: Industry
  description?: string
  workspaceId?: string | null   // null = global (read-only), string = workspace-specific
  stages: TemplateStage[]
}

interface TemplateStage {
  id: string
  name: string
  order: number
  expectedDurationHours: number
  color: string   // Hex color e.g. "#4CAF50"
}

type Industry =
  | 'auto_repair'
  | 'electronics_repair'
  | 'furniture'
  | 'logistics'
  | 'home_services'
  | 'custom'
```

---

## Analytics Overview

```typescript
interface AnalyticsOverview {
  total: number
  active: number
  completed: number
  onHold: number
  newThisMonth: number
  averageRating: string | null   // Decimal string e.g. "4.6", null if no feedback yet
}
```

---

## Auth Store State

Persisted to `localStorage` under key `giyant-auth`.

```typescript
interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
}
```

---

## Form Input Types

Used with React Hook Form + Zod validation.

### Login

```typescript
interface LoginFormValues {
  email: string     // required, valid email
  password: string  // required, min 6 chars
}
```

### Register

```typescript
interface RegisterFormValues {
  workspaceName: string   // required
  name: string            // required
  email: string           // required, valid email
  password: string        // required, min 6 chars
}
```

### Add Process Update

```typescript
interface AddUpdateFormValues {
  content: string          // required
  isClientVisible: boolean // default: false
}
```

### Client Feedback

```typescript
interface FeedbackFormValues {
  rating: number    // 1–5
  comment: string   // optional
}
```
