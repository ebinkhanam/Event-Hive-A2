# EventHive API

A RESTful event management and ticket booking API built with **Node.js, Express 5, TypeScript, PostgreSQL, and Zod**.

Anyone can browse and search events. Organizers manage their own events, and signed-in users can book tickets, view their bookings, and cancel eligible bookings. The API uses **JWT** for authentication, **bcryptjs** for password hashing, and **Zod** for request validation.

---

## Table of Contents

- [Live Deployment](#live-deployment)
- [Interview Video](#interview-video)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
- [Authentication](#authentication)
- [Response Format](#response-format)
- [API Endpoints](#api-endpoints)
  - [Auth](#auth)
  - [Events](#events)
  - [Bookings](#bookings)
- [Error Handling](#error-handling)
- [Seat Inventory](#seat-inventory)
- [Database Schema](#database-schema)
- [License](#license)

---

## Live Deployment

| Resource | URL |
| --- | --- |
| Live API | <https://b8-a2-vycr.vercel.app/> |
| Repository | <https://github.com/ebinkhanam/Event-Hive-A2> |

Check that the app is responding:

```bash
curl -fsS https://b8-a2-vycr.vercel.app/
```

`GET /` returns `200 OK` with:

```json
{
  "message": "This is Root Route"
}
```

The root route does not query the database. To check that the deployed app can read from PostgreSQL, call [`GET /api/v1/events`](https://b8-a2-vycr.vercel.app/api/v1/events).

[`vercel.json`](./vercel.json) routes requests to `dist/server.js`, which is produced by `npm run build`. Set `DATABASE_URL`, `JWT_SECRET`, and `JWT_EXPIRES_IN` in the Vercel project's environment settings rather than uploading `.env`.

---

## Interview Video

The interview video has not been linked yet.

---

## Features

- JWT-based authentication (signup / login)
- Role-based authorization: `attendee` and `organizer`
- Public, case-insensitive search by event title or description
- Organizer-only event creation and owner-only updates and deletion
- Booking and cancellation for signed-in users; organizers cannot book their own events
- Transactional seat updates that prevent overbooking and double seat restoration
- Confirmed bookings block event deletion
- Centralized validation and error handling
- Automatic database schema initialization on startup

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express 5 |
| Database | PostgreSQL (Neon) |
| Validation | Zod |
| Authentication | JSON Web Token (jsonwebtoken) |
| Password Hashing | bcryptjs |
| Build Tool | tsup |
| Dev Runner | tsx |

---

## Project Structure

```text
.
├── src
│   ├── app.ts                     # Express app & route mounting
│   ├── server.ts                  # Server bootstrap
│   ├── config
│   │   ├── db.ts                  # PostgreSQL connection pool
│   │   ├── env.ts                 # Environment configuration
│   │   └── schemas.ts             # Table creation / initDB
│   ├── middleware
│   │   ├── auth.middleware.ts     # JWT auth & role authorization
│   │   ├── error.middleware.ts    # Global error handler
│   │   └── validate.middleware.ts # Zod body/params/query validation
│   ├── modules
│   │   ├── auth                 # Signup & login
│   │   ├── event                # Event CRUD
│   │   └── booking              # Ticket booking & cancellation
│   ├── types                    # Shared TypeScript types
│   └── utils                    # AppError & response helpers
├── .env.example
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsup.config.ts
├── vercel.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 24.11.0 or newer on the 24.x line is recommended. The locked `tsup` version requires `^22.18.0 || ^24.11.0 || >=26.0.0`.
- npm, using the committed `package-lock.json`
- An existing PostgreSQL database (local or hosted, e.g. Neon). The database user must be able to create tables on first startup and read and write app data.

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/ebinkhanam/Event-Hive-A2.git
cd Event-Hive-A2

# 2. Install the locked dependencies
npm ci

# 3. Create your environment file
cp .env.example .env
```

Fill in `.env` with your PostgreSQL connection string and JWT settings before starting the app. See [Environment Variables](#environment-variables).

```bash
npm run dev
```

With `PORT=5000` from the template, open <http://localhost:5000>. If `PORT` is not set, the app listens on `3000`.

The server runs `initDB()` before it starts listening. It creates the `users`, `events`, and `bookings` tables if they do not exist; it does not migrate existing tables.

### Production Build

```bash
npm run build
npm start
```

---

## Environment Variables

Set these in the process environment or in a `.env` file in the project root. See [`.env.example`](./.env.example) for the template.

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `PORT` | No | Port the server listens on (defaults to `3000`) | `5000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://user:pass@host:5432/db?sslmode=require` |
| `JWT_SECRET` | Yes | Secret used to sign JWT tokens | `super_secret_key` |
| `JWT_EXPIRES_IN` | Yes | Token lifetime (include a time unit) | `1d` |

Example `.env`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=1d
```

For local PostgreSQL without TLS, use a connection string without `sslmode=require`, for example `postgresql://postgres:password@localhost:5432/eventhive`.

> Replace the example `JWT_SECRET` with a strong private value. Never commit `.env` or real database credentials.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the server in watch mode with `tsx` |
| `npm run build` | Bundle the app with `tsup` into `dist/` |
| `npm start` | Run the built server from `dist/server.js` |

To type-check after `npm ci`, run `npm exec -- tsc --noEmit`.

---

## API Overview

**Base URL (local, using `.env.example`):** `http://localhost:5000`

**Base URL (live):** `https://b8-a2-vycr.vercel.app`

The ten API endpoints use the `/api/v1` prefix. The root check at `/` is separate.

| Method | Endpoint | Access | Success | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | `201` | Register a new user |
| `POST` | `/api/v1/auth/login` | Public | `200` | Log in and receive a JWT |
| `GET` | `/api/v1/events` | Public | `200` | List or search events |
| `GET` | `/api/v1/events/:id` | Public | `200` | Get an event with organizer details |
| `POST` | `/api/v1/events` | Organizer | `201` | Create an event |
| `PATCH` | `/api/v1/events/:id` | Organizer who owns the event | `200` | Update an event |
| `DELETE` | `/api/v1/events/:id` | Organizer who owns the event | `200` | Delete an event |
| `POST` | `/api/v1/bookings` | Signed-in user (not the event owner) | `201` | Book tickets for an event |
| `GET` | `/api/v1/bookings` | Signed-in user | `200` | List the current user's bookings |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking owner | `200` | Cancel a booking |

Send request bodies as JSON with `Content-Type: application/json` and use `snake_case` field names (e.g. `total_seats`). User, event, and booking IDs are UUID strings. Counts are JSON numbers. Send `price` as a JSON number; responses return `price` and `total_price` as decimal strings such as `"1500.00"`. Dates and timestamps in responses are ISO 8601 strings.

---

## Authentication

Get a JWT from `data.token` in the login response. Protected routes accept either of these `Authorization` header formats; send only one:

```http
Authorization: Bearer <your_jwt_token>
```

```http
Authorization: <your_jwt_token>
```

Missing, malformed, expired, and invalid tokens return `401 Unauthorized`.

**Roles**

| Role | Capabilities |
| --- | --- |
| `attendee` | Browse events, book tickets, cancel own bookings |
| `organizer` | Everything an attendee can do, plus create/update/delete own events |

> Organizers cannot book their own events.

---

## Response Format

### Success

The `/api/v1` routes return `success`, `message`, and `data`. Depending on the endpoint, `data` is an object, an array (possibly empty), or `null` for event deletion:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

### Error

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

The optional `errors` array gives field-level validation details. Business-rule errors and authentication or permission errors normally include only `success` and `message`.

---

## API Endpoints

Use a local test database for examples that create, update, or delete data. In the same shell, set:

```bash
BASE_URL=http://localhost:5000
```

Sign up and log in with two separate accounts: an organizer and an attendee. Set `ORGANIZER_TOKEN` and `ATTENDEE_TOKEN` to their respective `data.token` values. Use the `data.id` from event creation for `EVENT_ID` and from booking creation for `BOOKING_ID`. The IDs and timestamps in the sample responses are illustrative.

To test the full flow, create an event as the organizer, then list and retrieve it. Book two tickets as the attendee, update capacity as the organizer, and list and cancel the booking as the attendee. The organizer can delete the event once there are no confirmed bookings left.

### Auth

#### 1. Register (Signup)

```http
POST /api/v1/auth/signup
Content-Type: application/json
```

**Request Body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `name` | string | Yes | Trimmed; must not be empty |
| `email` | string | Yes | Valid email (trimmed & lowercased) |
| `password` | string | Yes | Non-empty |
| `role` | string | No | `attendee` or `organizer`. Defaults to `attendee` only if omitted; `null` and `""` are invalid. |

**Example Request**

```bash
curl -X POST "$BASE_URL/api/v1/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ayesha Rahman",
    "email": "ayesha@example.com",
    "password": "example-password",
    "role": "organizer"
  }'
```

For an attendee, use a different email and omit `role` or set it to `attendee`.

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
    "name": "Ayesha Rahman",
    "email": "ayesha@example.com",
    "role": "organizer",
    "created_at": "2030-09-13T10:00:00.000Z",
    "updated_at": "2030-09-13T10:00:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Validation failed |
| `409` | The normalized email is already registered, including during simultaneous signups |

---

#### 2. Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

**Request Body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `email` | string | Yes | Valid email (trimmed & lowercased) |
| `password` | string | Yes | Non-empty |

**Example Request**

```bash
curl -X POST "$BASE_URL/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ayesha@example.com",
    "password": "example-password"
  }'
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
      "name": "Ayesha Rahman",
      "email": "ayesha@example.com",
      "role": "organizer"
    }
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Validation failed |
| `401` | Invalid email or password |

---

### Events

#### 3. List / Search Events

```http
GET /api/v1/events
GET /api/v1/events?search=tech
```

**Query Parameters**

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `search` | string | No | Case-insensitive search on title or description, up to 100 characters after trimming |

Results are sorted by creation time, newest first. Omit `search` (or leave it empty) to list all events, including past events. If nothing matches, `data` is `[]`.

**Example Request**

```bash
curl --get "$BASE_URL/api/v1/events" --data-urlencode "search=tech"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
      "title": "Tech Conference",
      "description": "A conference about modern technology.",
      "category": "Technology",
      "date": "2030-09-20T09:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 200,
      "available_seats": 200,
      "price": "1500.00",
      "organizer_id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
      "created_at": "2030-09-13T10:15:00.000Z",
      "updated_at": "2030-09-13T10:15:00.000Z"
    }
  ]
}
```

An invalid `search` parameter returns `400` with validation details.

---

#### 4. Get Event by ID

```http
GET /api/v1/events/:id
```

**Path Parameters**

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | UUID | Yes | Event ID |

**Example Request**

```bash
curl "$BASE_URL/api/v1/events/$EVENT_ID"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
    "title": "Tech Conference",
    "description": "A conference about modern technology.",
    "category": "Technology",
    "date": "2030-09-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 200,
    "available_seats": 200,
    "price": "1500.00",
    "organizer_id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
    "organizer": {
      "id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
      "name": "Ayesha Rahman",
      "email": "ayesha@example.com"
    },
    "created_at": "2030-09-13T10:15:00.000Z",
    "updated_at": "2030-09-13T10:15:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Invalid event ID (not a UUID) |
| `404` | No event exists for this UUID |

---

#### 5. Create Event

> **Access:** Authenticated `organizer` only.

```http
POST /api/v1/events
Authorization: Bearer <organizer_token>
Content-Type: application/json
```

**Request Body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `title` | string | Yes | Non-empty |
| `description` | string | Yes | Non-empty after trimming; stored as `TEXT`, not limited to 100 characters |
| `category` | string | Yes | Non-empty |
| `date` | string | Yes | ISO 8601 UTC datetime ending in `Z` |
| `location` | string | Yes | Non-empty |
| `total_seats` | number | Yes | Integer > 0 |
| `price` | number | Yes | Non-negative, up to 2 decimal places |

The server takes `organizer_id` from the token and sets `available_seats` to `total_seats`. Those are not request fields. Choose a future `date` to make the event bookable.

**Example Request**

```bash
EVENT_DATE=$(node -p 'new Date(Date.now() + 7 * 86400000).toISOString()')
curl -X POST "$BASE_URL/api/v1/events" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  --data-binary @- <<JSON
{
  "title": "Tech Conference",
  "description": "A conference about modern technology.",
  "category": "Technology",
  "date": "$EVENT_DATE",
  "location": "Dhaka",
  "total_seats": 200,
  "price": 1500
}
JSON
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
    "title": "Tech Conference",
    "description": "A conference about modern technology.",
    "category": "Technology",
    "date": "2030-09-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 200,
    "available_seats": 200,
    "price": "1500.00",
    "organizer_id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
    "created_at": "2030-09-13T10:15:00.000Z",
    "updated_at": "2030-09-13T10:15:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Validation failed |
| `401` | Missing / invalid token |
| `403` | User is not an organizer |

---

#### 6. Update Event

> **Access:** Authenticated `organizer` and the owner of the event.

```http
PATCH /api/v1/events/:id
Authorization: Bearer <organizer_token>
Content-Type: application/json
```

**Request Body** — send any of the following fields (at least one required):

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | Non-empty |
| `description` | string | Non-empty after trimming; no 100-character column limit |
| `category` | string | Non-empty |
| `date` | string | ISO 8601 UTC datetime ending in `Z` |
| `location` | string | Non-empty |
| `total_seats` | number | Integer > 0, cannot be lower than tickets already sold |
| `price` | number | Non-negative, up to 2 decimal places |

Omitted fields keep their current values. Updating `total_seats` recalculates `available_seats` as the new capacity minus confirmed tickets. Once the event is found and the caller is allowed to update it, an empty object or a body with only unrecognized fields returns `400` with `errors[0].field` set to `body`.

**Example Request**

```bash
curl -X PATCH "$BASE_URL/api/v1/events/$EVENT_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  -d '{"total_seats": 250}'
```

**Success Response — `200 OK`** (full updated event; this example has two confirmed tickets)

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
    "title": "Tech Conference",
    "description": "A conference about modern technology.",
    "category": "Technology",
    "date": "2030-09-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 250,
    "available_seats": 248,
    "price": "1500.00",
    "organizer_id": "6f1a2b3c-4d5e-4f70-8192-a3b4c5d6e7f8",
    "created_at": "2030-09-13T10:15:00.000Z",
    "updated_at": "2030-09-13T12:15:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Invalid event ID or body, no updatable fields, or capacity below the confirmed ticket count |
| `401` | Missing / invalid token |
| `403` | Not an organizer or not the event owner |
| `404` | Event not found |

---

#### 7. Delete Event

> **Access:** Authenticated `organizer` and the owner of the event.

An event can be deleted only when it has no confirmed bookings. Any cancelled bookings for that event are deleted with it.

```http
DELETE /api/v1/events/:id
Authorization: Bearer <organizer_token>
```

**Example Request**

```bash
curl -X DELETE "$BASE_URL/api/v1/events/$EVENT_ID" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Invalid event ID or the event has confirmed bookings |
| `401` | Missing / invalid token |
| `403` | Not an organizer or not the event owner |
| `404` | Event not found |

---

### Bookings

#### 8. Create Booking

> **Access:** Any authenticated user (organizers cannot book their own events).

```http
POST /api/v1/bookings
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `event_id` | string | Yes | Valid UUID of an existing event |
| `tickets_booked` | number | Yes | Integer > 0 |

**Business Rules**

- Event must exist.
- Event date must be in the future.
- Organizer cannot book their own event.
- There must be enough available seats.
- The server uses the signed-in user's ID as `attendee_id`, calculates `total_price` from the current event price and ticket count, and creates a `confirmed` booking. The seat decrement and booking insert succeed or roll back together.

**Example Request**

```bash
curl -X POST "$BASE_URL/api/v1/bookings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATTENDEE_TOKEN" \
  --data-binary @- <<JSON
{
  "event_id": "$EVENT_ID",
  "tickets_booked": 2
}
JSON
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": "b2c3d4e5-f678-40ab-8def-1234567890ab",
    "event_id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
    "attendee_id": "c3d4e5f6-7890-4bcd-8f12-34567890abcd",
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2030-09-13T12:00:00.000Z",
    "updated_at": "2030-09-13T12:00:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Validation failed / event passed / insufficient seats |
| `401` | Missing / invalid token |
| `403` | Organizer booking their own event |
| `404` | Event not found |

---

#### 9. Get My Bookings

> **Access:** Any authenticated user.

Returns only the signed-in user's bookings, including cancelled ones, newest first by creation time. Each item includes a summary of the event; if the user has no bookings, `data` is `[]`.

```http
GET /api/v1/bookings
Authorization: Bearer <token>
```

**Example Request**

```bash
curl "$BASE_URL/api/v1/bookings" \
  -H "Authorization: $ATTENDEE_TOKEN"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": "b2c3d4e5-f678-40ab-8def-1234567890ab",
      "event": {
        "id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
        "title": "Tech Conference",
        "date": "2030-09-20T09:00:00.000Z",
        "location": "Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2030-09-13T12:00:00.000Z"
    }
  ]
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `401` | Missing / invalid token |

---

#### 10. Cancel Booking

> **Access:** The owner of the booking.

```http
PATCH /api/v1/bookings/:id/cancel
Authorization: Bearer <token>
```

**Path Parameters**

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | UUID | Yes | Booking ID |

**Business Rules**

- Booking must exist and belong to the current user.
- Booking must not already be cancelled.
- The event date must still be in the future.
- Cancellation sets `status` to `cancelled` and restores the booked seats in the same transaction. It does not delete the booking.

No request body is needed.

**Example Request**

```bash
curl -X PATCH "$BASE_URL/api/v1/bookings/$BOOKING_ID/cancel" \
  -H "Authorization: Bearer $ATTENDEE_TOKEN"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": "b2c3d4e5-f678-40ab-8def-1234567890ab",
    "event_id": "a1b2c3d4-e5f6-4890-abcd-ef1234567890",
    "attendee_id": "c3d4e5f6-7890-4bcd-8f12-34567890abcd",
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2030-09-13T12:00:00.000Z",
    "updated_at": "2030-09-13T12:30:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Invalid booking ID or the event has already passed |
| `401` | Missing / invalid token |
| `403` | Booking belongs to another user |
| `404` | Booking not found |
| `409` | Booking is already cancelled |

---

## Error Handling

Errors handled by the application use this JSON shape. An unmatched URL uses Express's default `404` response instead.

```json
{
  "success": false,
  "message": "Forbidden"
}
```

Validation failures return `400` with an `errors` array. For example, malformed JSON returns:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "body", "message": "Request body must be valid JSON" }
  ]
}
```

On event update, event deletion, and booking cancellation routes, the server authenticates the caller and validates the route inputs before looking up the resource. A missing resource returns `404` before role or ownership checks can return `403`.

### Common Status Codes

| Status | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Bad request / validation error / business rule violation |
| `401` | Invalid login credentials or missing/invalid authentication token |
| `403` | Authenticated but not allowed |
| `404` | Resource not found |
| `409` | Conflict (duplicate email, booking already cancelled) |
| `500` | Internal server error |

---

## Seat Inventory

Booking creation, cancellation, event updates, and event deletion all use PostgreSQL transactions and lock the same event row before changing its inventory. Requests for the same event cannot decrement or restore seats at the same time. If a write fails, PostgreSQL rolls back the accompanying changes.

- A new booking reduces available seats only when enough seats remain.
- Only the first successful cancellation restores seats; repeating it returns `409` while the cancelled booking still exists.
- Capacity updates count only confirmed tickets and reject capacity below that count.
- Event deletion checks for confirmed bookings while holding the event lock.

---

## Database Schema

Tables are created automatically on server startup if missing. Primary keys default to `gen_random_uuid()`. The limits below are storage constraints; not all are enforced by request validation.

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `name` | VARCHAR(100) | Required |
| `email` | VARCHAR(100) | Unique, required |
| `password` | VARCHAR(100) | bcrypt hash; never returned by the API |
| `role` | VARCHAR(20) | `attendee` (default) or `organizer` |
| `created_at` | TIMESTAMP | Default `NOW()` |
| `updated_at` | TIMESTAMP | Default `NOW()` |

### `events`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `title` | VARCHAR(100) | Required |
| `description` | TEXT | Required; no 100-character limit |
| `category` | VARCHAR(100) | Required |
| `date` | TIMESTAMP | Required |
| `location` | VARCHAR(100) | Required |
| `total_seats` | INTEGER | > 0 |
| `available_seats` | INTEGER | `0 <= available_seats <= total_seats` |
| `price` | NUMERIC(10,2) | >= 0 |
| `organizer_id` | UUID | References `users(id)` |
| `created_at` | TIMESTAMP | Default `NOW()` |
| `updated_at` | TIMESTAMP | Default `NOW()` |

### `bookings`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `event_id` | UUID | References `events(id)` with `ON DELETE CASCADE` |
| `attendee_id` | UUID | References `users(id)` |
| `tickets_booked` | INTEGER | > 0 |
| `total_price` | NUMERIC(10,2) | >= 0 |
| `status` | VARCHAR(20) | `confirmed` (default) or `cancelled` |
| `created_at` | TIMESTAMP | Default `NOW()` |
| `updated_at` | TIMESTAMP | Default `NOW()` |

If upgrading an older database where `events.description` is still `VARCHAR(100)`, apply this one-time schema change to that database. Startup does not alter existing columns.

```sql
ALTER TABLE events ALTER COLUMN description TYPE TEXT;
```

---

## License

[`package.json`](./package.json) declares the **ISC** license.
