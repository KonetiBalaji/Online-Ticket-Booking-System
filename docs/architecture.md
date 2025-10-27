## Online Ticket Booking System – Architecture

This project implements a simple Online Ticket Booking System with a React frontend, a Django REST API using DRF + MongoEngine, and MongoDB as the database.

### High-level Diagram

```startLine:endLine:docs/architecture.md
// Client (React + Vite)
//  - Pages: Events, Event Detail (seat selection), My Bookings, Booking Confirmation
//  - Auth: Login/Signup, token stored in localStorage, axios interceptor sets Bearer token
//  - Features: search, sort, pagination

// Backend (Django + DRF + MongoEngine)
//  - Auth endpoints: /api/auth/register, /api/auth/login, /api/auth/me
//  - Events endpoints: /api/events, /api/events/:id
//  - Bookings endpoints: /api/bookings, /api/bookings/:id, /api/bookings/:id/qr
//  - JWT issued with SimpleJWT; custom auth backend extracts user_id claim
//  - Swagger Docs: /api/docs

// Database (MongoDB)
//  - Collections: users, events (with embedded seats), bookings
```

### Data Model

```startLine:endLine:docs/architecture.md
// users
//  - email, name, password_hash, created_at

// events
//  - name, description, date_time, venue, base_price, tags, seats[], created_at
//  - seats[] is a list of embedded documents: { section, row, number, price, is_available }

// bookings
//  - user -> Reference(User), event -> Reference(Event), seats[] (embedded copy),
//    status, total_amount, qr_token, created_at
```

### Request Flow (Booking)

1. User logs in, gets JWT (Authorization: Bearer <token>).
2. User selects event seats and POSTs to `/api/bookings`.
3. API validates seat availability, marks seats unavailable on the `event`, creates a `booking`, computes total, returns booking.
4. Client navigates to booking confirmation, fetches booking and QR image from `/api/bookings/:id/qr`.

### Non-Functional Notes

- CORS enabled for local dev (`http://localhost:5173`).
- Pagination, search (regex), and sorting done at the API for events.
- QR token generated per booking; QR encodes booking id + token.
- API schema and Swagger UI available under `/api/docs`.


