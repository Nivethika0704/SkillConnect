# SkillConnect – Connecting Skills with Needs

A full-stack, mobile-first MERN service booking marketplace connecting customers in Chennai with verified local skilled workers (plumbers, electricians, carpenters, AC technicians, painters, cleaners, tailors, computer repair technicians, and gardeners).

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Lucide React, React Leaflet + OpenStreetMap, Axios, React Toastify
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose *(with automatic, clearly indicated in-memory Demo Mode if `MONGO_URI` is not configured)*
- **Security:** JWT authentication, `bcryptjs` password hashing, role-based access control (`customer`, `worker`, `admin`)

## Prerequisites

1. **Node.js (v18+ LTS)** and **npm**
2. **MongoDB** (optional for quick demo — MongoDB Atlas or local MongoDB Community Server)

## Installation & Running Locally

### 1. Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```

### 2. Configure Environment Variables (`server/.env`)
- **Option A — Run with MongoDB (Persistent Database):** Set `MONGO_URI` in `server/.env`, then run `cd server && npm run seed`.
- **Option B — Run in Demo Mode:** Leave `MONGO_URI=` blank. The server starts automatically in explicit Demo Mode with in-memory Chennai sample data and shows a clear Demo Mode banner in the UI.

### 3. Start Backend & Frontend
Terminal 1:
```bash
cd server
npm run dev
```
Terminal 2:
```bash
cd client
npm run dev
```
Open **http://localhost:5173**.

## Demo Accounts (Password: `Password123!`)
- **Customer:** `ananya@skillconnect.in`
- **Worker:** `ravi@skillconnect.in`
- **Admin:** `admin@skillconnect.in`
