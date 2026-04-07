# GiyantTrace Client — API Reference

Base URL: `{NEXT_PUBLIC_API_URL}/api/v1`  
Default: `http://localhost:3001/api/v1`

All authenticated endpoints require `Authorization: Bearer {token}` header. This is injected automatically by the Axios interceptor in `src/lib/api.ts`.

---

## Authentication

### POST `/auth/login`

```json
// Request
{
  "email": "user@example.com",
  "password": "secret"
}

// Response 200
{
  "user": {
    "id": "uuid",
    "name": "Jane Smith",
    "email": "user@example.com",
    "role": "owner",
    "workspaceId": "uuid"
  },
  "accessToken": "eyJ..."
}
```

### POST `/auth/register`

```json
// Request
{
  "workspaceName": "Smith Auto Repair",
  "name": "Jane Smith",
  "email": "jane@smithauto.com",
  "password": "secret"
}

// Response 201 — same shape as login response
```

---

## Processes

### GET `/processes`

Returns all processes for the authenticated workspace.

```json
// Response 200
[
  {
    "id": "uuid",
    "title": "BMW 3 Series Oil Change",
    "referenceNumber": "REF-0042",
    "status": "active",
    "progressPercentage": 40,
    "trackingToken": "abc123",
    "client": { "id": "uuid", "name": "John Doe", "phone": "+1234567890" },
    "stages": [...],
    "totalCost": "150.00",
    "currency": "USD",
    "expectedCompletionAt": "2026-04-10T12:00:00Z",
    "createdAt": "2026-04-01T09:00:00Z"
  }
]
```

### GET `/processes/:id`

Returns a single process with full stage and update detail.

```json
// Response 200
{
  "id": "uuid",
  "title": "...",
  "referenceNumber": "REF-0042",
  "status": "active",
  "progressPercentage": 40,
  "trackingToken": "abc123",
  "client": { "id": "uuid", "name": "John Doe", "phone": "...", "email": "..." },
  "totalCost": "150.00",
  "currency": "USD",
  "expectedCompletionAt": "2026-04-10T12:00:00Z",
  "stages": [
    {
      "id": "uuid",
      "name": "Intake",
      "status": "completed",
      "order": 1,
      "completedAt": "2026-04-01T10:00:00Z",
      "updates": [
        {
          "id": "uuid",
          "content": "Vehicle received",
          "isClientVisible": true,
          "createdAt": "2026-04-01T10:00:00Z"
        }
      ]
    },
    {
      "id": "uuid",
      "name": "Repair",
      "status": "active",
      "order": 2,
      "completedAt": null,
      "updates": []
    }
  ]
}
```

### POST `/processes/:id/advance`

Advances the process to the next stage.

```
// Request: no body

// Response 200 — updated Process object
```

### POST `/processes/:id/updates`

Adds a note/update to the current active stage.

```json
// Request
{
  "content": "Oil filter replaced.",
  "isClientVisible": true
}

// Response 201 — created Update object
{
  "id": "uuid",
  "content": "Oil filter replaced.",
  "isClientVisible": true,
  "createdAt": "2026-04-07T14:00:00Z"
}
```

---

## Clients

### GET `/clients`

Returns all clients in the authenticated workspace.

```json
// Response 200
[
  {
    "id": "uuid",
    "name": "John Doe",
    "phone": "+1234567890",
    "email": "john@example.com",
    "createdAt": "2026-03-01T00:00:00Z"
  }
]
```

---

## Templates

### GET `/templates`

Returns global templates plus workspace-specific templates.

```json
// Response 200
[
  {
    "id": "uuid",
    "name": "Auto Repair Standard",
    "industry": "auto_repair",
    "description": "Standard workflow for most auto repair jobs",
    "workspaceId": null,
    "stages": [
      {
        "id": "uuid",
        "name": "Intake",
        "order": 1,
        "expectedDurationHours": 1,
        "color": "#4CAF50"
      },
      {
        "id": "uuid",
        "name": "Diagnosis",
        "order": 2,
        "expectedDurationHours": 2,
        "color": "#2196F3"
      }
    ]
  }
]
```

Industry values: `auto_repair` | `electronics_repair` | `furniture` | `logistics` | `home_services` | `custom`

---

## Analytics

### GET `/analytics/overview`

Returns workspace-level statistics.

```json
// Response 200
{
  "total": 120,
  "active": 15,
  "completed": 98,
  "onHold": 7,
  "newThisMonth": 12,
  "averageRating": "4.6"
}
```

---

## Public Endpoints (No Auth)

These use the `publicApi` Axios instance (`/api/v1/public`).

### GET `/public/track/:token`

Fetches process data for the public tracking page. Returns only client-visible data.

```json
// Response 200
{
  "id": "uuid",
  "title": "BMW 3 Series Oil Change",
  "referenceNumber": "REF-0042",
  "status": "active",
  "progressPercentage": 40,
  "expectedCompletionAt": "2026-04-10T12:00:00Z",
  "client": { "name": "John Doe" },
  "stages": [
    {
      "id": "uuid",
      "name": "Intake",
      "status": "completed",
      "order": 1,
      "updates": [
        {
          "id": "uuid",
          "content": "Vehicle received.",
          "isClientVisible": true,
          "createdAt": "2026-04-01T10:00:00Z"
        }
      ]
    }
  ]
}

// Response 404 — token not found
{ "message": "Process not found" }
```

### POST `/public/track/:token/feedback`

Submits client feedback after a process is completed.

```json
// Request
{
  "rating": 5,
  "comment": "Great service, very fast!"
}

// Response 201
{ "message": "Feedback submitted" }
```

---

## Error Responses

| Status | Meaning |
|--------|---------|
| `400` | Bad request — invalid payload |
| `401` | Unauthorized — missing or expired token (triggers auto-logout) |
| `403` | Forbidden — insufficient permissions |
| `404` | Resource not found |
| `422` | Validation error — check `errors` field in response |
| `429` | Rate limited |
| `500` | Internal server error |

Error body:
```json
{
  "message": "Human-readable description",
  "errors": { "field": ["validation message"] }
}
```
