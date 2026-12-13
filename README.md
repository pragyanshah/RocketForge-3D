# AeroLaunch 3D

Interactive 3D rocket CAD builder, aerospace components catalog, flight kinematics simulator, and rocketry academy built with **React**, **Three.js**, **Vite**, and **Express**.

## Project Structure

- `frounthand/` — React 19 + Vite + Three.js frontend (proxies `/api` requests to `http://localhost:5000`)
- `backhand/` — Express backend service (`server.js`) exposing `/api/auth`, `/api/flights`, `/api/projects`, and `/api/status`
- `database/` — Local JSON file persistence (`normalDb.js` / `aerolaunch_data.json`) and Mongoose models (`User.js`, `FlightLog.js`)
- `PROJECT_TECHNICAL_DOCUMENTATION.md` — Detailed technical architecture and API reference

## Running Locally

1. **Install dependencies** (root backend and `frounthand` frontend):
   ```bash
   npm install
   cd frounthand
   npm install
   cd ..
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set a strong `JWT_SECRET` (plus `PORT` / `MONGODB_URI` if needed).

3. **Start the backend and frontend**:
   - **Backend (`http://localhost:5000`):**
     ```bash
     npm start
     ```
   - **Frontend (`http://localhost:5173`):**
     ```bash
     cd frounthand
     npm run dev
     ```
   *(On Windows `cmd`, `npm run dev` from the root directory also launches both processes.)*
