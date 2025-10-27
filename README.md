## Online Ticket Booking – Setup and Run

This project implements an Online Ticket Booking System using React (Vite) for the frontend, Django REST Framework with MongoEngine for the backend, and MongoDB for the database.

### Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB (local or Atlas)

### 1) Backend setup

```bash
cd server
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: . .venv/Scripts/Activate.ps1
pip install -r requirements.txt
copy env.example .env  # fill MONGODB_URI
python manage.py runserver 0.0.0.0:8000
```

Docs: open `http://localhost:8000/api/docs/`.

Seed demo data (optional):

```bash
python manage.py seed_demo
```

### 2) Frontend setup

```bash
cd client/yougo-frontend
npm install
copy env.example .env  # ensure VITE_API_BASE_URL=http://localhost:8000
npm run dev
```

Open `http://localhost:5173`.

### 3) E2E Test Flow

1. Register a user or use seeded user `demo@yougo.dev` / `password`.
2. Login.
3. Browse Events: search, sort, paginate.
4. Open an Event, select seats, Book.
5. See Booking Confirmation with QR.
6. Open My Bookings to view history.

### Project Structure

```startLine:endLine:README.md
// server/          Django + DRF + MongoEngine API
// client/yougo-frontend/  React + Vite app
// docs/architecture.md    Architecture overview
```

For details, see `docs/architecture.md`.


