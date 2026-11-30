# EventHive API

A REST API for event management and ticket booking, built with Express 5, TypeScript, and PostgreSQL.

Users can discover events, book tickets, view their bookings, and cancel reservations. Organizers can create and manage their own events.

## Links

- **Live API:** https://eventhive-api-five.vercel.app
- **API Base URL:** https://eventhive-api-five.vercel.app/api/v1
- **GitHub:** https://github.com/TamannaAfroz2666/eventhive-api
- **Interview Video:**https://drive.google.com/file/d/135EXRm_7qMjNt_08815YcgtAd52YbFwG/view?usp=sharing

## Technology Stack

- Node.js 22.x or 24.x
- Express 5
- TypeScript with strict mode
- PostgreSQL hosted on Neon
- Native `pg` driver with parameterized SQL
- Zod request validation
- bcrypt password hashing
- JSON Web Tokens
- Vercel deployment

## Features

- Registration with attendee and organizer roles
- JWT authentication
- Role and ownership authorization
- Public event listing and event details
- Partial event updates with seat recalculation
- Ticket booking with server-calculated prices
- Transaction-based seat updates
- Personal booking history
- Booking cancellation with seat restoration
- Centralized error handling

## Project Structure

Each feature follows the route → controller → service → model architecture.

| Location | Responsibility |

| `src/app.ts` | Express application and middleware registration |
| `src/server.ts` | Local server startup |
| `src/config/` | Environment and PostgreSQL configuration |
| `src/routes/index.ts` | Module router registration |
| `src/middleware/` | Authentication and centralized error handling |
| `src/utils/` | Shared validation and error utilities |
| `src/modules/auth/` | Registration and login |
| `src/modules/event/` | Event endpoints |
| `src/modules/booking/` | Booking endpoints |

Each module keeps its routes, validation, types, controller, service, and model in separate files.

- **Route:** Declares endpoints and middleware.
- **Validation:** Validates request input with Zod.
- **Controller:** Handles HTTP responses and authorization checks.
- **Service:** Handles business rules and transaction orchestration.
- **Model:** Executes parameterized PostgreSQL queries.
- **Types:** Contains TypeScript types and interfaces.

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/TamannaAfroz2666/eventhive-api.git
cd eventhive-api
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example`.

Configure the following values:

```dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
CORS_ORIGIN=http://localhost:3000
JWT_SECRET=replace_with_a_random_secret_at_least_32_characters
JWT_EXPIRES_IN=604800
```
### 4. Prepare the database

The application requires the `users`, `events`, and `bookings` tables.

Apply the project's database schema SQL and triggers to your PostgreSQL database before using the API. Installing dependencies or starting the server does not automatically create these tables.

The schema must include:

- Primary and foreign keys
- Unique user emails
- Valid role and booking-status constraints
- Positive ticket counts and event capacity
- Non-negative prices
- Available-seat bounds
- Automatic timestamps
- Cascade deletion of bookings when their event is deleted
- A safeguard against deleting events with confirmed bookings

### 5. Start development

```bash
npm run dev
```

Local base URL:

```text
http://localhost:4000/api/v1
```

### 6. Check types and build

```bash
npm run typecheck
npm run build
```

Run the compiled server:

```bash
npm start
```

## Authentication

Public endpoints do not require a token.

For protected endpoints, send the token received from login in either format:

```http
Authorization: Bearer <JWT_TOKEN>
```

or:

```http
Authorization: <JWT_TOKEN>
```

JWT custom claims contain:

```json
{
  "id": "<user UUID>",
  "role": "organizer"
}
```

The verified identity is attached to `req.user`.

- Missing, malformed, expired, or invalid token: `401`
- Authenticated user without permission: `403`
- For valid resource IDs, resource existence is checked before ownership.

## Roles

| Role | Permissions |
| --- | --- |
| `attendee` | Browse events, book tickets, view own bookings, cancel own bookings |
| `organizer` | Attendee permissions plus create, update, and delete own events |

Organizers cannot book their own events.

## Response Format

### Success

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

### Validation Error

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

### Business Error

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

Business errors may include an `errors` array. Stack traces and raw SQL errors are not returned.

IDs in this implementation are UUID strings. Monetary values in responses use two-decimal strings. Timestamps use ISO 8601 format.

## Endpoint Summary

All paths below are relative to `/api/v1`.

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Owning organizer |
| DELETE | `/events/:id` | Owning organizer |
| POST | `/bookings` | Authenticated user |
| GET | `/bookings` | Authenticated user |
| PATCH | `/bookings/:id/cancel` | Booking owner |

## API Documentation

### 1. Register

**POST `/api/v1/auth/signup`**

Public endpoint.

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

**201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "<user UUID>",
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-30T10:00:00.000Z",
    "updated_at": "2026-11-30T10:00:00.000Z"
  }
}
```

Passwords are hashed before storage and never included in responses.

**Errors:** `400` invalid input; `409` email already registered.

### 2. Login

**POST `/api/v1/auth/login`**

Public endpoint.

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": "<user UUID>",
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Errors:** `400` invalid input; `401` invalid email or password.

Unknown email and incorrect password return the same authentication failure message.

### 3. Create Event

**POST `/api/v1/events`**

Requires an organizer token.

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2027-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

- All listed fields are required.
- `total_seats` must be a positive integer.
- `price` must be non-negative and support two decimal places.
- `organizer_id` is taken from the authenticated user.
- `available_seats` initially equals `total_seats`.

**201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": "<event UUID>",
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2027-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": "<organizer UUID>",
    "created_at": "2026-11-30T10:30:00.000Z",
    "updated_at": "2026-11-30T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid input; `401` invalid authentication; `403` caller is not an organizer.

### 4. Get All Events

**GET `/api/v1/events`**

Public endpoint. Without a search term, events are returned newest first.

Optional search:

```text
GET /api/v1/events?search=TypeScript
```

The search requirement is a case-insensitive partial match on event title or description.

**200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": "<event UUID>",
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2027-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": "<organizer UUID>",
      "created_at": "2026-11-30T10:30:00.000Z",
      "updated_at": "2026-11-30T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `data: []`.

### 5. Get Single Event

**GET `/api/v1/events/:id`**

Public endpoint. Replace `:id` with an event UUID.

**200 OK**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": "<event UUID>",
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2027-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": "<organizer UUID>",
    "organizer": {
      "id": "<organizer UUID>",
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-30T10:30:00.000Z",
    "updated_at": "2026-11-30T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid ID; `404` event not found.

### 6. Update Event

**PATCH `/api/v1/events/:id`**

Requires the organizer who owns the event.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Allowed fields:

`title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.

At least one allowed field is required. Omitted fields remain unchanged.

When capacity changes:

```text
available_seats = new_total_seats - confirmed_tickets_sold
```

Cancelled bookings do not count as sold tickets. Capacity below confirmed tickets sold is rejected.

Price changes apply to future bookings only.

**200 OK**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": "<event UUID>",
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2027-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": "<organizer UUID>",
    "created_at": "2026-11-30T10:30:00.000Z",
    "updated_at": "2026-11-30T11:00:00.000Z"
  }
}
```

This example assumes no confirmed tickets have been sold.

**Errors:** `400` invalid input, empty update, or capacity below tickets sold; `401` invalid authentication; `403` insufficient permission; `404` event not found.

### 7. Delete Event

**DELETE `/api/v1/events/:id`**

Requires the organizer who owns the event. No request body is required.

Events with confirmed bookings cannot be deleted. Otherwise, the event is deleted together with its cancelled bookings.

**200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors:** `400` event has confirmed bookings; `401` invalid authentication; `403` insufficient permission; `404` event not found.

### 8. Book Tickets

**POST `/api/v1/bookings`**

Requires an attendee or organizer token.

```json
{
  "event_id": "<event UUID>",
  "tickets_booked": 2
}
```

- `tickets_booked` must be a positive integer.
- The event must exist and must not have passed.
- Organizers cannot book their own events.
- Enough seats must be available.
- `attendee_id` comes from the authenticated user.
- `total_price` is calculated from the event price.
- Seat deduction and booking creation are performed atomically.

**201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": "<booking UUID>",
    "event_id": "<event UUID>",
    "attendee_id": "<user UUID>",
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-30T11:15:00.000Z",
    "updated_at": "2026-11-30T11:15:00.000Z"
  }
}
```

**Errors:** `400` invalid input, insufficient seats, or past event; `401` invalid authentication; `403` booking own event; `404` event not found.

### 9. Get My Bookings

**GET `/api/v1/bookings`**

Requires authentication. Returns only the authenticated user's bookings, newest first, including confirmed and cancelled bookings.

**200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": "<booking UUID>",
      "event": {
        "id": "<event UUID>",
        "title": "TypeScript Masterclass",
        "date": "2027-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-30T11:15:00.000Z"
    }
  ]
}
```

No bookings returns `200` with `data: []`.

**Errors:** `401` invalid authentication.

### 10. Cancel Booking

**PATCH `/api/v1/bookings/:id/cancel`**

Requires the booking owner. No request body is required.

- The booking must exist.
- Only its owner can cancel it.
- Already cancelled bookings return `409`.
- Cancellation is rejected once the event has started.
- Cancellation changes status and restores seats atomically.
- Original booking price and creation timestamp remain unchanged.

**200 OK**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": "<booking UUID>",
    "event_id": "<event UUID>",
    "attendee_id": "<user UUID>",
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-30T11:15:00.000Z",
    "updated_at": "2026-11-30T12:00:00.000Z"
  }
}
```

**Errors:** `400` invalid ID or event already started; `401` invalid authentication; `403` booking belongs to another user; `404` booking not found; `409` already cancelled.

## HTTP Status Codes

| Code | Meaning |
| --- | --- |
| `200` | Successful retrieval, update, cancellation, or deletion |
| `201` | User, event, or booking created |
| `400` | Validation or business-rule failure |
| `401` | Missing or invalid authentication |
| `403` | Insufficient role or ownership permission |
| `404` | Resource not found |
| `409` | Duplicate email or already cancelled booking |
| `500` | Unexpected server failure |

## Postman Testing

1. Register an organizer and an attendee.
2. Log in to receive their tokens.
3. Use the organizer token to create an event.
4. Use the attendee token to book tickets.
5. Retrieve personal bookings.
6. Cancel a booking and verify restored seats.
7. Check invalid input, missing tokens, ownership restrictions,
   insufficient seats, duplicate emails, and repeated cancellation.
8. Test public event endpoints without authentication.

For protected requests, select Authorization → Bearer Token and paste the login token.

## Deployment

The API is deployed on Vercel, with PostgreSQL hosted on Neon.

Configure production environment variables in Vercel. Local `.env` values are not automatically uploaded.

Use a production JWT secret and the full Neon connection string, including its SSL parameters.

After changing deployment environment variables, redeploy and verify the live endpoints.

## Author

Tamanna Afroz