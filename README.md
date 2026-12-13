<div align="center">

![AeroLaunch 3D — 3D Rocket CAD Builder, Flight Simulator & Rocketry Academy](docs/assets/aerolaunch-banner.jpg)

# AeroLaunch 3D

**Interactive 3D Rocket CAD Builder, AI Aerospace Architect, Physics Flight Simulator & Rocketry Academy**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.185-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)

</div>

---

## Overview

**AeroLaunch 3D** is a full-stack web aerospace studio designed for model rocketeers, engineering students, and makers. It combines an interactive **Three.js 3D Rocket CAD Workstation**, **Barrowman stability & flight kinematics modeling**, an **AI Rocket Architect**, a **Components & Fleet Catalog**, and a gamified **Rocketry Academy**—backed by an Express API with zero-config local JSON persistence (`normalDb.js`).

---

## Visual Preview & Architecture

<div align="center">

![AeroLaunch 3D Workstation & Telemetry Concept Visual](docs/assets/workstation-preview.jpg)

*Concept preview illustrating the 3-panel AeroLaunch 3D CAD Builder, static test-fire viewport, and PAD-to-ORBIT telemetry HUD.*

</div>

### System Architecture

```mermaid
flowchart LR
    UI["React 19 + Three.js Frontend<br/>Vite Dev Server (:5173)"] -->|/api proxy| API["Express API Server<br/>backhand/server.js (:5000)"]
    API --> AUTH["/api/auth<br/>Register · Login · XP & Rank"]
    API --> FLIGHTS["/api/flights<br/>Save & Query Telemetry Logs"]
    API --> PROJ["/api/projects<br/>AI Skills · Auto-Stabilize · Apogee · Chat"]
    API --> STATUS["/api/status<br/>Runtime & DB Health"]
    AUTH & FLIGHTS --> DB[("normalDb.js<br/>aerolaunch_data.json")]
```

### Application Modules Flow

```mermaid
flowchart TD
    HOME["Command Center (/)<br/>Cadet Rank, XP & Flight Logs"] --> BUILDER["3D Rocket CAD Builder (/builder)<br/>Modular Stages, Static Fire, Exploded View"]
    HOME --> AI["Build with AI (/build-with-ai)<br/>Archetype Blueprints & AI Copilot"]
    HOME --> COMP["Components & Fleet (/components)<br/>Blueprint Schematics & Material Specs"]
    HOME --> LEARN["Academy Learn Hub (/learn)<br/>Anatomy Chapters & XP Progression"]
    BUILDER --> SIM["Testing & Ascent Telemetry HUD<br/>Stability Margins & Flight Logging"]
```

---

## Key Features

### 1. 3D Rocket CAD Workstation (`/builder`)
- **Modular Rocket Assembly:** Build from scratch or customize presets across 7 hardware categories (`NOSE_CONE`, `BODY_TUBE`, `PAYLOAD`, `FIN_SET`, `MOTOR_MOUNT`, `RECOVERY`, `HARDWARE`).
- **Real-Time Aerodynamics (`rocketPhysics.js`):** Computes Center of Gravity (CG), Center of Pressure (CP), and Barrowman stability margins in calibers across **12 aerospace materials** (Carbon Fiber, Stainless Steel, Titanium Grid, Gold MLI Foil, Balsa, Kraft Cardboard, etc.) and **25 rocket motors** (`A8-3` through `CTI-I285`).
- **Interactive 3D Inspection:** 360° spherical orbit controls, **Exploded View** slider, **X-Ray** internal view, **Holographic Wireframe** mode, **Parachute Deployment**, **Static Engine Test-Fire** with procedural Web Audio synthesis (`audioFx.js`), and **4K PNG Snapshot Export**.
- **5 Studio Environments:** *CircuitLab Pro*, *Cleanroom White*, *Cape Canaveral*, *NASA Blueprint*, and *Starbase Amber*.

### 2. Build with AI (`/build-with-ai`)
- **Pre-Engineered Archetypes:** Load blueprints like *SkyDart Alpha*, *AeroProbe Stratos*, and *Valkyrie Transonic* with computed stability and mission profiles.
- **AI Optimization Endpoints:** Run server-backed **Auto-Stabilize**, **Apogee Optimization**, and interactive **Aerospace Copilot Q&A**.

### 3. Components & Fleet Catalog (`/components`)
- Vector blueprint schematics, material swatch previews, motor impulse tables, and real-world rocket presets (*Astra-1*, *Alpha III*, orbital launchers, and more).

### 4. Rocketry Academy & Altitude HUD (`/learn` + `ScrollTelemetry`)
- Guided rocketry anatomy lessons with **XP & Rank Progression** (*Flight Cadet* → *Junior Specialist* → *Flight Officer* → *Flight Commander* → *Lieutenant Commander*).
- Interactive right-edge **Altitude Ascent HUD** featuring drag controls and simulated ascent from **Pad 39A (0 km)** past the **100 km Kármán Line** to **LEO (200 km)**.

---

## Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/status` | Server health and local database status |
| `POST` | `/api/auth/register` | Register a new cadet profile (JWT + bcrypt) |
| `POST` | `/api/auth/login` | Authenticate cadet and issue JWT |
| `POST` | `/api/auth/update-xp` | Persist cadet XP and rank updates |
| `POST` | `/api/flights/save` | Save flight telemetry (apogee, speed, burn time, motor) |
| `GET` | `/api/flights/history/:email` | Retrieve recent flight logs for a cadet |
| `GET` | `/api/projects/ai-skills` | Fetch step-by-step AI rocketry project guide & archetypes |
| `POST` | `/api/projects/ai-advice` | Analyze rocket design and return engineering recommendations |
| `POST` | `/api/projects/ai-auto-stabilize` | Automatically tune fin/mass parameters for safe stability |
| `POST` | `/api/projects/ai-optimize-apogee` | Optimize motor and airframe config for peak altitude |
| `POST` | `/api/projects/ai-chat` | Interactive aerospace copilot Q&A |

---

## Project Structure

```text
aero-launch-3d/
├── backhand/                  # Express API server & route handlers
│   ├── routes/                # auth.js, flights.js, projects.js
│   └── server.js              # Entry point (port 5000)
├── database/                  # Local JSON persistence + Mongoose models
│   ├── normalDb.js            # Zero-config local file DB engine
│   ├── aerolaunch_data.json   # Seeded cadet & flight telemetry records
│   ├── User.js
│   └── FlightLog.js
├── frounthand/                # React 19 + Vite + Three.js client
│   ├── src/
│   │   ├── components/        # Navbar, RocketCursor, ScrollTelemetry, VibeFX, TestingSession
│   │   ├── context/           # AuthContext, RocketContext
│   │   ├── pages/             # Home, Builder, BuildWithAI, Components, Learn, Login
│   │   └── utils/             # rocketPhysics.js, rocketPresets.js, builderComponents.js
│   └── vite.config.js         # Vite dev config + /api proxy to :5000
├── docs/assets/               # Repository visual assets
├── .env.example               # Environment variable template
├── PROJECT_TECHNICAL_DOCUMENTATION.md
└── package.json
```

---

## Getting Started Locally

### 1. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frounthand
npm install
cd ..
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the repository root and set a strong `JWT_SECRET`:
```bash
cp .env.example .env
```

> **Note:** An external MongoDB server is **not required** out of the box—the backend uses `database/normalDb.js` (`database/aerolaunch_data.json`) automatically with pre-seeded demo profiles.
>
> **Demo Login Credentials (`/login`):**
> - **Username / Email:** `commander` *(or `commander@aerolaunch.com`)*
> - **Password:** `commander123`
> - Or click **Quick Demo Login** directly on the sign-in screen.

### 3. Run Both Servers
Start the Express backend (`http://localhost:5000`):
```bash
npm start
```

In a second terminal, start the Vite frontend (`http://localhost:5173`):
```bash
cd frounthand
npm run dev
```

*(On Windows `cmd`, running `npm run dev` from the repository root launches both processes.)*

---

## Documentation

For detailed mathematical models, component matrices, and system specifications, see [`PROJECT_TECHNICAL_DOCUMENTATION.md`](PROJECT_TECHNICAL_DOCUMENTATION.md).
