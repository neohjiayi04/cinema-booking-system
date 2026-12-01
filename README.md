# 🎬 CINEMAX — Cinema Booking System

A full-stack web app where customers browse movies, pick seats on a live seat map and manage their bookings, while administrators manage movies, halls, showtimes, users and bookings.

**Highlights:** real-time seat sync (WebSocket) · server-side booking validation · role-based access (JWT) · automated tests · Docker + CI/CD

> Academic project. Online payment is not included.


## ✨ Features

**Customer**
- Register / log in, browse movies, view details and showtimes
- Interactive seat map with real-time availability (no double booking)
- Automatic total, unique booking reference and QR code
- Booking history (upcoming / completed / cancelled), cancel or update eligible bookings

**Administrator**
- Dashboard to manage movies, halls, showtimes, users and bookings
- Showtime end time is calculated from movie duration, with cleaning time between shows
- Preview the customer page without signing out

**Key System Highlights**
| Feature | Benefit |
|---|---|
| Real-time seat synchronisation | Reduces conflicting seat selections |
| Server-side booking validation | Protects business rules from client-side manipulation |
| Interactive seat map | Provides intuitive seat selection |
| QR booking confirmation | Provides convenient booking verification |
| Booking history tabs | Separates upcoming and past bookings |
| Automatic movie end time | Reduces manual scheduling errors |
| Cleaning-time consideration | Helps prevent overlapping showtimes |
| Admin customer-page preview | Allows admins to inspect the customer experience |
| Role-based access control | Separates customer and admin privileges |
| Docker deployment | Provides a consistent development environment |
| Automated CI testing | Detects regressions before integration |

 

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Database | MongoDB |
| Auth | JWT, bcrypt |
| Real-time | WebSocket (`ws`) |
| Deployment | Docker Compose, Nginx |
| Testing / CI | Node.js Test Runner, ESLint, GitHub Actions, GHCR |

 

## 🏗️ Architecture

```text
Browser ──► React + Vite (5174) ──REST──► Express API (3001) ──► MongoDB (27019)
                                              │
                                              └── WebSocket ──► live seat updates
```

**Data model:** `users`, `movies`, `halls`, `showtimes`, `bookings`
(Each booking belongs to a showtime, which links a movie to a hall)

 
## 🚀 Quick Start (Docker, Recommended)

**Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) and [Git](https://git-scm.com/). Node.js is **not required** when using Docker.

### 1. Clone the project

```bash
git clone <repository-url>
cd cinema-booking-system
```

### 2. Create the `.env` file

Copy the provided `.env.example` file to `.env`:

**Windows (PowerShell):**

```powershell
copy .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Open `.env` and set `JWT_SECRET` to a secure random string:

```env
JWT_SECRET=replace-with-a-long-random-string
```

> ⚠️ `.env` contains local configuration and must not be committed to Git. Only `.env.example` is included in the repository.

### 3. Start the application

From the project root:

```bash
docker compose up --build
```

The first build may take a few minutes.

### 4. Initialise the demo database

After the containers are running, open another terminal and run:

```bash
docker compose exec backend npm run seed
```

This creates the required demonstration data, including users, movies, halls, showtimes and bookings. Existing records are not duplicated.

### 5. Open the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5174 |
| Backend API | http://localhost:3001/api |
| WebSocket | ws://localhost:3001 |

### 6. Log in with a demo account

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@cinema.local` | `Admin123!` |
| Customer | `customer@cinema.local` | `Customer123!` |

### 7. Stop the application

Press `Ctrl+C`, or run:

```bash
docker compose down
```

> ⚠️ **Do not use `docker compose down -v` unless you intentionally want to delete the MongoDB volume and its data.**

## 🗄️ Database

MongoDB runs inside Docker, so no separate MongoDB installation is required.

### Seed Demo Data

To initialise or re-run the demonstration data:

```bash
docker compose exec backend npm run seed
```

The seed script creates the required sample users, movies, halls, showtimes and bookings while avoiding duplicate records.

### MongoDB Compass (Optional)

MongoDB can be accessed from the host machine using:

```text
mongodb://localhost:27019
```

Database:

```text
cinema_booking
```

| Connection | Address |
|---|---|
| Backend container | `mongodb://mongodb:27017` |
| MongoDB Compass / host machine | `mongodb://localhost:27019` |

Port `27019` on the host is mapped to MongoDB's port `27017` inside the container.

MongoDB data is stored in the Docker volume:

```text
cinema-booking-system_mongo_data
```

The volume persists when containers are stopped, rebuilt or recreated.


## 🧑‍💻 Local Development

This option runs the frontend and backend directly with Node.js instead of using the Docker application containers. MongoDB can either be installed locally or run separately in Docker.

**Requirements:** Node.js 22+ and a running MongoDB instance.

### 1. Start MongoDB

One option is to run MongoDB using Docker:

```bash
docker run -d --name cinema-mongo -p 27017:27017 -v cinema-mongo-data:/data/db mongo:8
```

### 2. Start the Backend

In the first terminal:

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=3001
MONGO_URI=mongodb://localhost:27017
DB_NAME=cinema_booking
JWT_SECRET=replace-with-a-long-random-string
CLIENT_ORIGIN=http://localhost:5173
CINEMA_TIMEZONE=Asia/Kuala_Lumpur
SHOWTIME_CLEANING_MINUTES=20
```

Seed the database and start the backend:

```bash
npm run seed
npm run dev
```
<img width="500" alt="Cinema Booking System screenshot" src="https://github.com/user-attachments/assets/0e1074ae-689c-4418-8ae4-6196e598ae5c" />

### 3. Start the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, usually:

```text
http://localhost:5173
```

### Development Commands

| Area | Command | Purpose |
|---|---|---|
| Backend | `npm install` | Install dependencies |
| Backend | `npm run dev` | Start development server |
| Backend | `npm start` | Start production server |
| Backend | `npm run seed` | Seed the database |
| Frontend | `npm install` | Install dependencies |
| Frontend | `npm run dev` | Start Vite development server |


## 🔐 Roles & Security

| Role | Can do |
|---|---|
| Customer | Browse, select seats, book, manage own bookings |
| Administrator | Everything above plus manage movies, halls, showtimes, users and all bookings |

- Passwords hashed with bcrypt; protected routes check JWT and role
- Critical rules are enforced **on the server**, not only in the UI: duplicate or already-booked seats are rejected, seats must belong to the hall, totals are computed from selected seats

 

## 📡 API & Real-Time

REST base: `http://localhost:3001/api`

```text
/api/auth   /api/movies   /api/halls   /api/showtimes   /api/bookings   /api/users
```

```text
GET  /api/bookings/my      POST   /api/bookings
GET  /api/bookings/:id     PUT    /api/bookings/:id     DELETE /api/bookings/:id
```

WebSocket events broadcast to everyone viewing the same showtime: `SEAT_BOOKED`, `SEATS_UPDATED`, `SEATS_RELEASED`.

 

## 🧪 Testing

| Area | Command | Purpose |
|---|---|---|
| **Frontend** | `npm test` | Run all frontend tests |
| | `npm run test:unit` | Run frontend unit tests |
| | `npm run test:watch` | Run tests in watch mode |
| | `npm run test:verbose` | Run tests with verbose output |
| | `npm run test:jest-style` | Run tests with Jest-style reporter |
| | `npm run lint` | Run ESLint |
| **Backend** | `npm test` | Run all backend tests |
| | `npm run test:unit` | Run backend unit tests |
| | `npm run test:integration` | Run backend integration tests |
| | `npm run test:clean` | Run tests with Jest-style reporter |
| | `npm run lint` | Run ESLint |

Tests cover authentication and authorisation, seat selection and validation (duplicate / unavailable seats), booking totals and business rules, API behaviour and frontend components.

 

## 🔄 CI/CD

GitHub Actions runs on every push:

```text
Install → Frontend lint / test / build → Backend syntax check / test / lint → Health smoke test → Publish Docker images to GHCR
```

 

## 📁 Project Structure

```text
cinema-booking-system/
├── .github/workflows/ci-cd.yml   # CI/CD pipeline
├── backend/
│   ├── src/                      # app, auth, config, db, seed, server, utils/
│   └── tests/                    # unit + integration tests
├── frontend/
│   └── src/
│       ├── components/           # Navbar, MovieCard, SeatMap, AdminLayout
│       ├── pages/                # customer/ and admin/ pages
│       ├── context/              # AuthContext
│       ├── services/             # api.js, websocket.js
│       └── styles/
├── docker-compose.yml
└── README.md
```

 

## 📄 License

Developed for academic purposes.
