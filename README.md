# EventHive API

A RESTful event management and ticket booking API built with **Node.js, Express 5, TypeScript, PostgreSQL, and Zod**.

EventHive lets **organizers** create and manage events while **attendees** browse events and book tickets. Authentication is handled with **JWT**, passwords are hashed with **bcryptjs**, and all request payloads are validated with **Zod**.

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
- [Database Schema](#database-schema)
- [License](#license)

---

## Live Deployment

| Resource | URL |
| --- | --- |
| Live API | <https://b8-a2-vycr.vercel.app/> |
| Repository | <https://github.com/FarhatulZannat/A2_EventHive> |

Quick health check:

```bash
curl https://b8-a2-vycr.vercel.app/
```

Expected response:

```text
this is root route
```

---

## Interview Video

> **Watch the project walkthrough / interview here:** [Interview Video Link](https://your-interview-video-link-here)

<!-- TODO: Replace the placeholder above with the actual interview video URL. -->

---

## Features

- JWT-based authentication (signup / login)
- Role-based authorization: `attendee` and `organizer`
- Organizers can create, update, and delete their own events
- Attendees can book and cancel tickets
- Automatic seat availability tracking
- Prevent overbooking with atomic seat decrements
- Prevent organizers from booking their own events
- Prevent cancelling bookings for events that have already passed
- Search events by title or description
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
├── tsconfig.json
├── tsup.config.ts
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- A PostgreSQL database (local or hosted, e.g. Neon)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/FarhatulZannat/A2_EventHive.git
cd A2_EventHive

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env

# 4. Fill in the values in .env (see below)

# 5. Start the development server
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

On first startup, the required tables (`users`, `events`, `bookings`) are created automatically by `initDB()`.

### Production Build

```bash
npm run build
npm start
```

---

## Environment Variables

Create a `.env` file in the project root. A ready-to-use template is provided in [`.env.example`](./.env.example).

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `PORT` | No | Port the server listens on (defaults to `3000`) | `5000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://user:pass@host:5432/db?sslmode=require` |
| `JWT_SECRET` | Yes | Secret used to sign JWT tokens | `super_secret_key` |
| `JWT_EXPIRES_IN` | Yes | JWT expiration time | `1d` |

Example `.env`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=1d
```

> **Never commit your real `.env` file.** Only `.env.example` should be committed.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the server in watch mode with `tsx` |
| `npm run build` | Bundle the app with `tsup` into `dist/` |
| `npm start` | Run the built server from `dist/server.js` |

---

## API Overview

**Base URL (local):** `http://localhost:5000`

**Base URL (live):** `https://b8-a2-vycr.vercel.app`

All endpoints are prefixed with `/api/v1`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user |
| `POST` | `/api/v1/auth/login` | Public | Login and receive a JWT |
| `GET` | `/api/v1/events` | Public | List / search events |
| `GET` | `/api/v1/events/:id` | Public | Get a single event with organizer info |
| `POST` | `/api/v1/events` | Organizer | Create an event |
| `PATCH` | `/api/v1/events/:id` | Organizer (owner) | Update an event |
| `DELETE` | `/api/v1/events/:id` | Organizer (owner) | Delete an event |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets for an event |
| `GET` | `/api/v1/bookings` | Authenticated | Get the current user's bookings |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated | Cancel a booking |

---

## Authentication

Protected routes require a Bearer token in the `Authorization` header.

```http
Authorization: Bearer <your_jwt_token>
```

Obtain a token by calling `/api/v1/auth/login`.

**Roles**

| Role | Capabilities |
| --- | --- |
| `attendee` | Browse events, book tickets, cancel own bookings |
| `organizer` | Everything an attendee can do, plus create/update/delete own events |

> Organizers cannot book their own events.

---

## Response Format

### Success

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": {}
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

`errors` is only present for validation failures.

---

## API Endpoints

### Auth

#### 1. Register (Signup)

```http
POST /api/v1/auth/signup
Content-Type: application/json
```

**Request Body**

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `name` | string | Yes | Non-empty |
| `email` | string | Yes | Valid email (trimmed & lowercased) |
| `password` | string | Yes | Non-empty |
| `role` | string | No | `attendee` or `organizer` (default: `attendee`) |

**Example Request**

```bash
curl -X POST https://b8-a2-vycr.vercel.app/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ayesha Rahman",
    "email": "ayesha@example.com",
    "password": "secret123",
    "role": "organizer"
  }'
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "6f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
    "name": "Ayesha Rahman",
    "email": "ayesha@example.com",
    "role": "organizer",
    "created_at": "2026-12-03T10:00:00.000Z",
    "updated_at": "2026-12-03T10:00:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Validation failed |
| `409` | Email already registered |

---

#### 2. Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

**Request Body**

| Field | Type | Required |
| --- | --- | --- |
| `email` | string | Yes |
| `password` | string | Yes |

**Example Request**

```bash
curl -X POST https://b8-a2-vycr.vercel.app/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ayesha@example.com",
    "password": "secret123"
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
      "id": "6f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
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
| `search` | string | No | Case-insensitive search on title and description |

**Example Request**

```bash
curl "https://b8-a2-vycr.vercel.app/api/v1/events?search=tech"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "title": "Tech Conference 2026",
      "description": "A conference about modern technology.",
      "category": "Technology",
      "date": "2026-12-20T09:00:00.000Z",
      "location": "Dhaka",
      "total_seats": 200,
      "available_seats": 150,
      "price": "1500.00",
      "organizer_id": "6f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
      "created_at": "2026-12-03T10:00:00.000Z",
      "updated_at": "2026-12-03T10:00:00.000Z"
    }
  ]
}
```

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
curl https://b8-a2-vycr.vercel.app/api/v1/events/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Tech Conference 2026",
    "description": "A conference about modern technology.",
    "category": "Technology",
    "date": "2026-12-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 200,
    "available_seats": 150,
    "price": "1500.00",
    "organizer_id": "6f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
    "organizer": {
      "id": "6f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
      "name": "Ayesha Rahman",
      "email": "ayesha@example.com"
    },
    "created_at": "2026-12-03T10:00:00.000Z",
    "updated_at": "2026-12-03T10:00:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Invalid event ID (not a UUID) |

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
| `description` | string | Yes | Non-empty |
| `category` | string | Yes | Non-empty |
| `date` | string | Yes | ISO 8601 datetime |
| `location` | string | Yes | Non-empty |
| `total_seats` | number | Yes | Integer > 0 |
| `price` | number | Yes | >= 0, max 2 decimal places |

**Example Request**

```bash
curl -X POST https://b8-a2-vycr.vercel.app/api/v1/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <organizer_token>" \
  -d '{
    "title": "Tech Conference 2026",
    "description": "A conference about modern technology.",
    "category": "Technology",
    "date": "2026-12-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 200,
    "price": 1500
  }'
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Tech Conference 2026",
    "description": "A conference about modern technology.",
    "category": "Technology",
    "date": "2026-12-20T09:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 200,
    "available_seats": 200,
    "price": "1500.00",
    "organizer_id": "6f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
    "created_at": "2026-12-03T10:00:00.000Z",
    "updated_at": "2026-12-03T10:00:00.000Z"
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
| `description` | string | Non-empty |
| `category` | string | Non-empty |
| `date` | string | ISO 8601 datetime |
| `location` | string | Non-empty |
| `total_seats` | number | Integer > 0, cannot be lower than tickets already sold |
| `price` | number | >= 0, max 2 decimal places |

**Example Request**

```bash
curl -X PATCH https://b8-a2-vycr.vercel.app/api/v1/events/a1b2c3d4-e5f6-7890-abcd-ef1234567890 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <organizer_token>" \
  -d '{
    "location": "Chattogram",
    "price": 1200
  }'
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Tech Conference 2026",
    "location": "Chattogram",
    "total_seats": 200,
    "available_seats": 150,
    "price": "1200.00",
    "updated_at": "2026-12-03T11:00:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Validation failed / empty body / total seats below sold tickets |
| `401` | Missing / invalid token |
| `403` | Not an organizer or not the event owner |
| `404` | Event not found |

---

#### 7. Delete Event

> **Access:** Authenticated `organizer` and the owner of the event.

```http
DELETE /api/v1/events/:id
Authorization: Bearer <organizer_token>
```

**Example Request**

```bash
curl -X DELETE https://b8-a2-vycr.vercel.app/api/v1/events/a1b2c3d4-e5f6-7890-abcd-ef1234567890 \
  -H "Authorization: Bearer <organizer_token>"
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
| `400` | Event has confirmed bookings |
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
- Seat count is decremented atomically to prevent overbooking.

**Example Request**

```bash
curl -X POST https://b8-a2-vycr.vercel.app/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <attendee_token>" \
  -d '{
    "event_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "tickets_booked": 2
  }'
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": "b2c3d4e5-f678-90ab-cdef-1234567890ab",
    "event_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "attendee_id": "c3d4e5f6-7890-abcd-ef12-34567890abcd",
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-12-03T12:00:00.000Z",
    "updated_at": "2026-12-03T12:00:00.000Z"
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

```http
GET /api/v1/bookings
Authorization: Bearer <token>
```

**Example Request**

```bash
curl https://b8-a2-vycr.vercel.app/api/v1/bookings \
  -H "Authorization: Bearer <attendee_token>"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": "b2c3d4e5-f678-90ab-cdef-1234567890ab",
      "event": {
        "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        "title": "Tech Conference 2026",
        "date": "2026-12-20T09:00:00.000Z",
        "location": "Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-12-03T12:00:00.000Z"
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
- The event must not have already passed.
- Seats are restored after cancellation.

**Example Request**

```bash
curl -X PATCH https://b8-a2-vycr.vercel.app/api/v1/bookings/b2c3d4e5-f678-90ab-cdef-1234567890ab/cancel \
  -H "Authorization: Bearer <attendee_token>"
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": "b2c3d4e5-f678-90ab-cdef-1234567890ab",
    "event_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "attendee_id": "c3d4e5f6-7890-abcd-ef12-34567890abcd",
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-12-03T12:00:00.000Z",
    "updated_at": "2026-12-03T12:30:00.000Z"
  }
}
```

**Possible Errors**

| Status | Reason |
| --- | --- |
| `400` | Event has already passed |
| `401` | Missing / invalid token |
| `403` | Booking belongs to another user |
| `404` | Booking not found |
| `409` | Booking is already cancelled |

---

## Error Handling

All errors follow a consistent JSON shape:

```json
{
  "success": false,
  "message": "Forbidden"
}
```

Validation errors additionally include an `errors` array:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "price", "message": "Price must be 0 or greater" }
  ]
}
```

### Common Status Codes

| Status | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Bad request / validation error / business rule violation |
| `401` | Missing or invalid authentication token |
| `403` | Authenticated but not allowed |
| `404` | Resource not found |
| `409` | Conflict (duplicate email, booking already cancelled) |
| `500` | Internal server error |

---

## Database Schema

Tables are created automatically on server startup.

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `name` | VARCHAR(100) | Required |
| `email` | VARCHAR(100) | Unique, required |
| `password` | VARCHAR(100) | Hashed |
| `role` | VARCHAR(20) | `attendee` or `organizer` |
| `created_at` | TIMESTAMP | Default `NOW()` |
| `updated_at` | TIMESTAMP | Default `NOW()` |

### `events`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | UUID | Primary key |
| `title` | VARCHAR(100) | Required |
| `description` | VARCHAR(100) | Required |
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
| `event_id` | UUID | References `events(id)` |
| `attendee_id` | UUID | References `users(id)` |
| `tickets_booked` | INTEGER | > 0 |
| `total_price` | NUMERIC(10,2) | >= 0 |
| `status` | VARCHAR(20) | `confirmed` or `cancelled` |
| `created_at` | TIMESTAMP | Default `NOW()` |
| `updated_at` | TIMESTAMP | Default `NOW()` |

---

## License

This project is licensed under the **ISC License**.
