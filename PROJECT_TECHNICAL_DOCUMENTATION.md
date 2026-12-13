# AeroLaunch 3D — Comprehensive Technical Documentation & Architecture Reference

> **Document Version:** 1.0.0  
> **Classification:** Technical Architecture & Codebase Reverse-Engineering Specification  
> **Generated:** October 2026  
> **Workspace Path:** `c:\Users\AE\.gemini\antigravity\scratch\aerolaunch-3d`  
> **Target Production Platforms:** Windows / Linux / macOS (Node.js 18+, Modern Evergreen Web Browsers, MongoDB 6+)

---

## Table of Contents
1. [Project Overview & Executive Summary](#1-project-overview--executive-summary)
2. [Repository Structure & Directory Hierarchy](#2-repository-structure--directory-hierarchy)
3. [Technology Stack & Dependency Matrix](#3-technology-stack--dependency-matrix)
4. [System Architecture & Data Flow](#4-system-architecture--data-flow)
5. [Database Design & Data Schemas](#5-database-design--data-schemas)
6. [API Documentation & Endpoint Specifications](#6-api-documentation--endpoint-specifications)
7. [Frontend Architecture & Component Matrix](#7-frontend-architecture--component-matrix)
8. [Core Mathematical, Physical & Aerodynamic Business Logic](#8-core-mathematical-physical--aerodynamic-business-logic)
9. [Security Architecture & Vulnerability Assessment](#9-security-architecture--vulnerability-assessment)
10. [Deployment, Environment Configuration & Containerization](#10-deployment-environment-configuration--containerization)
11. [Testing, Quality Assurance & Verification Results](#11-testing-quality-assurance--verification-results)
12. [Known Issues, Risks & Technical Debt](#12-known-issues-risks--technical-debt)
13. [Developer Operations & Extension Guide](#13-developer-operations--extension-guide)
14. [Cross-Project Interoperability & System Contracts](#14-cross-project-interoperability--system-contracts)

---

## 1. Project Overview & Executive Summary

### 1.1 Purpose & Mission
**AeroLaunch 3D** is an interactive, full-stack aerospace engineering suite and rocketry academy designed for model rocketeers, aerospace students, engineering cadets, and makers. The application bridges the gap between high-level CAD simulation software (like OpenRocket or RockSim) and hands-on, accessible educational learning.

### 1.2 Core Capabilities
1. **Interactive 3D Rocket CAD Workstation (`/builder`):**
   - High-precision 3D CAD launchpad workspace rendered on a $26 \times 26$ unit beveled launch platform.
   - 360° spherical orbit camera controls (azimuthal and $-77^\circ \text{ to } +77^\circ$ polar tilt for top-down and engine-bell inspection).
   - Dynamic proportional auto-scaling normalizing rockets ranging from 30 cm model kits to 110 m Saturn V boosters.
   - Real-time Center of Gravity (CG), Center of Pressure (CP), and Barrowman stability margin calculations.
   - Exploded view disassembly (0%–100%), static test-fire simulator with Web Audio roar synthesis, X-Ray internal transparency, and wireframe blueprint inspection.
   - Dedicated "Build From Scratch" custom rocket creation and drag-and-drop assembly onto the 3D canvas.
   - High-resolution 4K PNG model snapshot export.

2. **Aerospace Components & Fleet Catalog (`/components`):**
   - Exploration of 50+ real-world components across 7 categories (Nose Cones, Body Tubes, Payloads, Fins, Motor Mounts, Recovery Systems, Staging Hardware).
   - Dedicated 3D Component Telemetry Inspector with real-time procedural geometry visualization.
   - Comprehensive technical dossiers on 17 real-world orbital and model rockets.
   - Side-by-side comparative specification matrix.

3. **Physics Flight Simulator (`/simulator`):**
   - Numerical integration (Euler method at 20 Hz) flight kinematics engine.
   - Atmospheric density decay model ($\rho(h) = 1.22 \cdot e^{-h / 8000}$).
   - Live telemetry recording: altitude, velocity, acceleration, burn curve, apogee, and parachute descent.
   - Flight log synchronization with the MongoDB database.

4. **Cadet Rocketry Academy & DIY Masterclass (`/learn`):**
   - 8-chapter component anatomy encyclopedia.
   - 9-step beginner-friendly DIY model rocket construction guide.
   - Real-world aerospace engineering deep-dives (Tsiolkovsky rocket equation, liquid engines vs solid propellants, Falcon 9 reusability).
   - Searchable aerospace dictionary and official National Association of Rocketry (NAR) Safety Code rules.
   - Reading mastery tracking with experience points (XP) and rank progression.

5. **Cadet Command Center & Authentication (`/`, `/login`):**
   - Pilot profile management with JWT authentication and bcrypt password hashing.
   - Automated offline fallback mode ensuring full client usability even if MongoDB is offline.
   - Persistent cadet flight logs and telemetry tracking.

### 1.3 Implementation Status Matrix

| Module / Feature | Route / Endpoint | Implementation Status | Notes |
|---|---|---|---|
| Cadet Authentication | `/api/auth/login`, `/api/auth/register` | **Implemented** | JWT + bcrypt; supports offline mock fallback in client. |
| Cadet XP & Ranking | `/api/auth/update-xp` | **Implemented** | Auto-promotes cadets across 5 ranks based on XP thresholds. |
| Flight Log Persistence | `/api/flights/save`, `/api/flights/history` | **Implemented** | Stores flight apogee, speed, duration, motor used, and status. |
| Backend Health Check | `/api/status` | **Implemented** | Returns runtime server and database connection status. |
| 3D Rocket CAD Builder | `/builder` | **Implemented** | Three.js WebGL canvas, 5 studio themes, modular assembly, 360° orbit. |
| Scratch Rocket Workflow | `/builder` (`handleStartBlankRocket`) | **Implemented** | Clears presets; initializes customizable baseline on collar. |
| Components Catalog | `/components` | **Implemented** | 3 modes: All Components (50+), Fleet Models (17), Comparison Matrix. |
| Legacy Designer Route | `/designer` | **Deprecated / Redirected** | Automatically redirects to `/components` via React Router. |
| Flight Simulator Engine | `Simulator.jsx` (internal engine) | **Implemented** | 20 Hz Euler integration, atmospheric decay, telemetry HUD. |
| Academy Learning Hub | `/learn` | **Implemented** | 4 tracks, live search, 9-step DIY tutorial, reading mastery XP. |
| Docker Containerization | `Dockerfile`, `docker-compose.yml` | **Planned / Unimplemented** | Documented in deployment guide for future production release. |
| Automated Unit/E2E Tests | `npm test` | **Technical Debt** | Linting (`oxlint`) and production build succeed; test suites absent. |

---

## 2. Repository Structure & Directory Hierarchy

The project is structured as a fullstack monorepo featuring a decoupled Node.js/Express backend (`backhand/`), a standalone Mongoose data layer (`database/`), and a modern Vite/React/Three.js frontend (`frounthand/`).

```
c:\Users\AE\.gemini\antigravity\scratch\aerolaunch-3d/
│
├── .env                                  # Root environment configuration (MongoDB URI, JWT secret, Port)
├── package.json                          # Root monorepo orchestrator package
├── package-lock.json                     # Monorepo dependency lockfile
│
├── backhand/                             # REST API Backend Service
│   ├── package.json                      # Backend dependency manifest
│   ├── server.js                         # Express entrypoint, MongoDB connection, resilient middleware
│   └── routes/
│       ├── auth.js                       # Cadet authentication & XP update routes
│       └── flights.js                    # Telemetry flight logging & history routes
│
├── database/                             # Database Models & Persistent Data
│   ├── User.js                           # Mongoose User model (credentials, XP, rank)
│   ├── FlightLog.js                      # Mongoose FlightLog model (flight telemetry records)
│   └── db/                               # Embedded local MongoDB WiredTiger storage files
│
└── frounthand/                           # Single-Page Application (SPA) Frontend
    ├── index.html                        # HTML5 document root
    ├── package.json                      # Frontend dependencies (React 19, Three.js, Lucide)
    ├── package-lock.json                 # Frontend lockfile
    ├── vite.config.js                    # Vite bundler configuration & /api reverse proxy
    ├── .oxlintrc.json                    # Oxlint code quality configuration
    │
    ├── public/                           # Static assets
    │   ├── favicon.svg                   # Rocket favicon
    │   ├── icons.svg                     # SVG sprite sheet
    │   └── effect_preview.html           # Standalone 3D canvas effect testbed
    │
    └── src/
        ├── main.jsx                      # React 19 root entrypoint
        ├── App.jsx                       # Client-side xrouter & global provider tree
        ├── App.css                       # Application layout shell styling
        ├── index.css                     # Global design tokens, typography, CSS variables
        │
        ├── components/
        │   └── Navbar/
        │       ├── Navbar.jsx            # Top navigation bar, cadet badge, XP counter
        │       └── Navbar.css            # Glassmorphism navbar styles
        │
        ├── context/
        │   ├── AuthContext.jsx           # Cadet session state, JWT storage, offline demo fallback
        │   └── RocketContext.jsx         # Rocket assembly state, mutations, undo/redo history
        │
        ├── pages/
        │   ├── Home/
        │   │   ├── Home.jsx              # Cadet command center dashboard & flight logs table
        │   │   └── Home.css              # Dashboard layout styling
        │   │
        │   ├── Builder/
        │   │   ├── Builder.jsx           # 3D CAD Builder, Three.js engine, platform, orbit controls
        │   │   └── Builder.css           # CAD workspace, floating drawer boxes, dock styling
        │   │
        │   ├── Components/
        │   │   ├── Components.jsx        # Components library, 3D inspector, fleet dossier, matrix
        │   │   └── Components.css        # Catalog grid, 3D telemetry inspector styling
        │   │
        │   ├── Designer/
        │   │   ├── Designer.jsx          # Legacy fleet explorer (retained for backward compatibility)
        │   │   └── Designer.css          # Legacy designer styles
        │   │
        │   ├── Learn/
        │   │   ├── Learn.jsx             # Comprehensive learning academy & 9-step DIY tutorial
        │   │   └── Learn.css             # Academy stepper, track pills, glossary styling
        │   │
        │   ├── Login/
        │   │   ├── Login.jsx             # Cadet login/registration with 3D Cyber Plexus background
        │   │   └── Login.css             # Cyberpunk authentication styling
        │   │
        │   └── Simulator/
        │       ├── Simulator.jsx         # Numerical flight kinematics simulator & HUD dials
        │       └── Simulator.css         # Flight HUD and telemetry charts styling
        │
        └── utils/
            ├── rocketPhysics.js          # Barrowman equations, CG/CP physics, materials, motor data
            ├── builderComponents.js      # Palette templates (50+ components across 7 categories)
            ├── rocketPresets.js          # Assembly presets for all 17 iconic models
            └── rocketEncyclopedia.js     # Research-grade technical dossiers & specs (1,613 lines)
```

---

## 3. Technology Stack & Dependency Matrix

### 3.1 Backend & Database Dependencies
The backend is built on **Node.js** with an **Express.js** REST API and **Mongoose** object data modeling (ODM) connecting to **MongoDB**.

| Package | Version | Purpose | Architectural Justification |
|---|---|---|---|
| `express` | `^4.19.2` | Core Web Server Framework | Lightweight HTTP routing, JSON body parsing, and middleware pipeline. |
| `mongoose` | `^8.3.1` | MongoDB Object Data Modeling (ODM) | Schema definition, type casting, validation, and auto-indexing. |
| `bcryptjs` | `^2.4.3` | Cryptographic Password Hashing | Secure one-way salting and hashing without native compile dependencies. |
| `jsonwebtoken` | `^9.0.2` | Stateless Token Authentication | Cryptographically signed tokens with 24-hour expiration. |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing | Enables secure requests between Vite dev server (`:5173`) and Express (`:5000`). |
| `dotenv` | `^16.4.5` | Environment Variable Loading | Reads `.env` configuration file into `process.env`. |
| `nodemon` | `^3.1.0` | Development Process Monitor | Automatically restarts backend server on source code edits. |

### 3.2 Frontend Dependencies
The frontend is built on **React 19** using **Vite 8** as the build tool and bundler, with **Three.js** handling 3D WebGL rendering.

| Package | Version | Purpose | Architectural Justification |
|---|---|---|---|
| `react` | `^19.2.8` | Core UI Framework | Declarative component state management and reconciliation. |
| `react-dom` | `^19.2.8` | DOM Renderer for React | Mounting React components to browser document root. |
| `react-router-dom` | `^7.18.2` | Client-Side Routing | Browser navigation, nested layouts, protected routes, and redirects. |
| `three` | `^0.185.1` | WebGL 3D Graphics Engine | Real-time 3D rocket CAD rendering, materials, lighting, and scene graph. |
| `lucide-react` | `^1.28.0` | Vector Iconography Library | Tree-shakable, consistent SVG icons across all modules. |
| `vite` | `^8.2.0` | Build Tool & Dev Server | Sub-second Hot Module Replacement (HMR) and optimized Rollup bundling. |
| `@vitejs/plugin-react` | `^6.0.4` | Vite React Support | Fast Refresh and JSX transformation via Babel. |
| `oxlint` | `^1.75.0` | High-Performance Linter | Rust-based linter executing 90+ rules in under 300 ms. |

---

## 4. System Architecture & Data Flow

### 4.1 High-Level Component Relationship

```mermaid
graph TD
    subgraph Client [Frontend SPA (Vite / React 19 - Port 5173)]
        UI[User Interface & Pages]
        AuthCtx[AuthContext - JWT & User Session]
        RktCtx[RocketContext - Assembly State & History]
        PhysEngine[rocketPhysics.js - Barrowman Equations]
        ThreeJS[Three.js WebGL Engine - 3D Viewport]
    end

    subgraph Server [Backend Service (Express.js - Port 5000)]
        MW[Express Resilience & CORS Middleware]
        AuthRouter[/api/auth - Login / Register / XP]
        FlightRouter[/api/flights - Telemetry Logs]
        StatusRouter[/api/status - Health Check]
    end

    subgraph DataTier [Database Layer]
        MongoDB[(MongoDB Database - Port 27017)]
        LocalWiredTiger[Embedded database/db Storage]
    end

    UI --> AuthCtx
    UI --> RktCtx
    RktCtx --> PhysEngine
    UI --> ThreeJS
    PhysEngine --> ThreeJS

    AuthCtx -- HTTP Requests (Proxy /api) --> MW
    UI -- Telemetry Stream / History --> MW

    MW --> AuthRouter
    MW --> FlightRouter
    MW --> StatusRouter

    AuthRouter --> MongoDB
    FlightRouter --> MongoDB
    MongoDB --> LocalWiredTiger

    %% Offline Resiliency Flow
    MW -.->|If MongoDB Offline| MockFallback[Mock Offline Telemetry & Fallback Handlers]
    MockFallback -.->|Graceful JSON Response| UI
```

### 4.2 Sequence Flow: Rocket Assembly & Flight Telemetry Logging

```mermaid
sequenceDiagram
    autonumber
    actor Cadet as Pilot Cadet
    participant Builder as Builder.jsx (3D Viewport)
    participant Context as RocketContext.jsx
    participant Physics as rocketPhysics.js
    participant Sim as Simulator.jsx
    participant Backend as Express API (/api/flights)
    participant DB as MongoDB (FlightLog)

    Cadet->>Builder: Adds or Modifies Component (e.g. Estes C6-5 Motor)
    Builder->>Context: addComponent(template)
    Context->>Context: commitHistory() for Undo/Redo
    Context->>Context: synthesizeRocket(assembly)
    Context->>Physics: getPhysicalProperties(rocket, assembly)
    Physics-->>Context: Returns { mass, cg, cp, stability, refRadius }
    Context-->>Builder: Re-renders 3D Scene (Anchored at Y=0)
    
    Cadet->>Sim: Clicks "Launch Rocket"
    Sim->>Sim: Runs 20 Hz Euler Kinematics Loop
    Note over Sim: Computes Thrust(t) - Drag(v) - Gravity(m)
    Sim->>Sim: Achieves Apogee & Deploys Parachute
    Sim->>Sim: Detects Touchdown (Altitude <= 0.1m)
    
    Sim->>Backend: POST /api/flights/save { email, apogee, maxSpeed, motorUsed }
    alt MongoDB is Online
        Backend->>DB: FlightLog.create(logData)
        DB-->>Backend: Saved Document
        Backend-->>Sim: { success: true, log: newLog }
    else MongoDB is Offline
        Backend-->>Sim: { success: true, offline: true, msg: 'Telemetry logged offline' }
    end
    Sim-->>Cadet: Displays Flight Summary & Updates Telemetry Table
```

---

## 5. Database Design & Data Schemas

The application utilizes MongoDB via Mongoose. The data layer is designed around two collections: `users` and `flightlogs`.

### 5.1 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ FLIGHT_LOG : owns
    USER {
        ObjectId _id PK "Unique identifier"
        String email UK "Cadet email address (unique, indexed, lowercase)"
        String password "Bcrypt hashed password (salt rounds: 10)"
        String username "Derived cadet handle (e.g., pilot from pilot@test.com)"
        Number xp "Accumulated flight experience points (default: 100)"
        String rank "Pilot title: Flight Cadet, Elite Pilot, Lt. Commander"
        Date createdAt "Registration timestamp"
    }
    FLIGHT_LOG {
        ObjectId _id PK "Telemetry record identifier"
        String email FK "Reference to User.email (indexed, lowercase)"
        Number apogee "Maximum vertical altitude achieved (meters)"
        Number maxSpeed "Maximum recorded velocity (m/s)"
        Number flightTime "Total flight duration from liftoff to touchdown (seconds)"
        String motorUsed "Engine designation (e.g., C6-5, AeroTech G80)"
        Boolean parachuteDeployed "True if recovery deployment succeeded"
        String landingStatus "Touchdown classification (e.g., Soft Landing)"
        Date createdAt "Flight execution timestamp"
    }
```

### 5.2 Schema Specifications

#### Collection: `users`
- **File:** `database/User.js`
- **Mongoose Model:** `mongoose.model('User', UserSchema)`

| Field | BSON Type | Constraints | Default | Description |
|---|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Auto | Unique user document ID. |
| `email` | `String` | Required, Unique, Trim, Lowercase | — | Cadet authentication email and relational foreign identifier. |
| `password` | `String` | Required | — | 60-character bcrypt hash. Never returned in plaintext. |
| `username` | `String` | Required | — | User display handle. |
| `xp` | `Number` | Optional | `100` | Experience points earned through simulator flights and chapter mastery. |
| `rank` | `String` | Optional | `'Flight Cadet'` | Cadet rank derived from XP thresholds: `< 200`: Flight Cadet, `200–299`: Elite Pilot, `≥ 300`: Lieutenant Commander. |
| `createdAt` | `Date` | Optional | `Date.now` | ISO 8601 registration timestamp. |

#### Collection: `flightlogs`
- **File:** `database/FlightLog.js`
- **Mongoose Model:** `mongoose.model('FlightLog', FlightLogSchema)`

| Field | BSON Type | Constraints | Default | Description |
|---|---|---|---|---|
| `_id` | `ObjectId` | Primary Key, Auto-generated | Auto | Unique telemetry log record ID. |
| `email` | `String` | Required, Index, Trim, Lowercase | — | Ties flight record to pilot cadet email. |
| `apogee` | `Number` | Required | — | Peak altitude reached in meters, rounded to 1 decimal place. |
| `maxSpeed` | `Number` | Required | — | Maximum ascent velocity in meters per second (m/s). |
| `flightTime` | `Number` | Required | — | Total flight time from ignition to ground touchdown (seconds). |
| `motorUsed` | `String` | Optional | `'AeroTech G80'` | Motor code installed in rocket during flight (e.g., `C6-5`, `D12-5`). |
| `parachuteDeployed` | `Boolean` | Optional | `true` | Indicates whether the recovery ejection charge fired successfully. |
| `landingStatus` | `String` | Optional | `'Soft Landing'` | Landing assessment (e.g., `'Soft Landing'`, `'Ballistic Impact'`). |
| `createdAt` | `Date` | Optional | `Date.now` | Timestamp of simulated flight execution. |

---

## 6. API Documentation & Endpoint Specifications

All endpoints are hosted by Express under `/api`. When running through Vite's local dev server (`http://localhost:5173`), requests to `/api` are automatically proxied to `http://localhost:5000`.

### 6.1 Authentication Endpoints (`/api/auth`)

#### 1. Register Cadet
- **Endpoint:** `POST /api/auth/register`
- **File:** `backhand/routes/auth.js:11`
- **Description:** Registers a new pilot cadet, generates a bcrypt salt/hash, creates the user record, and issues a 24-hour JWT token.
- **Request Headers:** `Content-Type: application/json`
- **Request Body Schema:**
  ```json
  {
    "email": "pilot@aerolaunch.com",
    "password": "securePassword123"
  }
  ```
- **Validation Rules:** Both `email` and `password` must be non-empty strings. `email` is checked for uniqueness.
- **Responses:**
  - `200 OK`: Registration successful.
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "6717a421b8...",
        "username": "pilot",
        "email": "pilot@aerolaunch.com",
        "xp": 100,
        "rank": "Flight Cadet"
      }
    }
    ```
  - `400 Bad Request`: Validation failure or duplicate email (`{ "msg": "Cadet already registered" }`).
  - `500 Internal Server Error`: Database connection error.
  - `503 Service Unavailable`: Triggered by middleware when MongoDB is offline.

#### 2. Cadet Login
- **Endpoint:** `POST /api/auth/login`
- **File:** `backhand/routes/auth.js:62`
- **Description:** Authenticates credentials via `bcrypt.compare` and returns a fresh JWT token.
- **Request Body Schema:**
  ```json
  {
    "email": "pilot@aerolaunch.com",
    "password": "securePassword123"
  }
  ```
- **Responses:**
  - `200 OK`: Returns JWT token and cadet profile.
  - `400 Bad Request`: Invalid email or password (`{ "msg": "Cadet credentials invalid" }`).
  - `500 Internal Server Error`: Database error.
  - `503 Service Unavailable`: Triggered when MongoDB is offline.

#### 3. Update Cadet XP & Rank
- **Endpoint:** `POST /api/auth/update-xp`
- **File:** `backhand/routes/auth.js:104`
- **Description:** Updates the user's XP in MongoDB and recalculates rank.
- **Rank Tier Calculation:**
  - $\text{XP} \ge 300 \implies \text{'Lieutenant Commander'}$
  - $\text{XP} \ge 200 \implies \text{'Elite Pilot'}$
  - $\text{XP} < 200 \implies \text{'Flight Cadet'}$
- **Request Body Schema:**
  ```json
  {
    "email": "pilot@aerolaunch.com",
    "xp": 250
  }
  ```
- **Responses:**
  - `200 OK`: `{ "xp": 250, "rank": "Elite Pilot" }`
  - `400 Bad Request`: Missing parameters.
  - `404 Not Found`: User email does not exist.

### 6.2 Telemetry & Flight History Endpoints (`/api/flights`)

#### 4. Save Simulated Flight Log
- **Endpoint:** `POST /api/flights/save`
- **File:** `backhand/routes/flights.js:7`
- **Description:** Persists simulated flight statistics upon touchdown.
- **Request Body Schema:**
  ```json
  {
    "email": "pilot@aerolaunch.com",
    "apogee": 184.2,
    "maxSpeed": 62.4,
    "flightTime": 24.8,
    "motorUsed": "C6-5",
    "parachuteDeployed": true,
    "landingStatus": "Soft Landing"
  }
  ```
- **Responses:**
  - `200 OK`: `{ "success": true, "log": { ... } }`
  - `200 OK (Offline Middleware)`: `{ "success": true, "offline": true, "msg": "Telemetry logged offline" }`
  - `400 Bad Request`: Missing core metrics (`email`, `apogee`, `maxSpeed`, `flightTime`).

#### 5. Get Cadet Flight History
- **Endpoint:** `GET /api/flights/history/:email`
- **File:** `backhand/routes/flights.js:35`
- **Description:** Retrieves the 10 most recent flight records for a given cadet, sorted descending by `createdAt`.
- **URL Parameter:** `email` (string)
- **Responses:**
  - `200 OK`: Array of flight documents.
  - `200 OK (Offline Middleware)`: Returns empty array `[]` when MongoDB is offline.
  - `400 Bad Request`: Email omitted.

### 6.3 System Health & Status Endpoint

#### 6. Server & Database Status
- **Endpoint:** `GET /api/status`
- **File:** `backhand/server.js:60`
- **Responses:**
  - `200 OK`:
    ```json
    {
      "status": "online",
      "database": "connected",
      "mongo_uri": "mongodb://127.0.0.1:27017/aerolaunch"
    }
    ```

---

## 7. Frontend Architecture & Component Matrix

### 7.1 Router & Page Hierarchy

```mermaid
graph LR
    App[App.jsx] --> AuthProv[AuthProvider]
    AuthProv --> RktProv[RocketProvider]
    RktProv --> RouterShell[BrowserRouter / App Shell]
    
    RouterShell --> Nav[Navbar Component]
    RouterShell --> Routes[Route Switcher]
    
    Routes --> R_Home["/ (Home.jsx)"]
    Routes --> R_Builder["/builder (Builder.jsx)"]
    Routes --> R_Components["/components (Components.jsx)"]
    Routes --> R_Designer["/designer (Redirect -> /components)"]
    Routes --> R_Sim["/simulator (Redirect -> /)"]
    Routes --> R_Learn["/learn (Learn.jsx)"]
    Routes --> R_Login["/login (Login.jsx)"]
```

### 7.2 Page Breakdown & Functional Roles

#### 1. Home Dashboard (`src/pages/Home/Home.jsx`)
- **Primary Function:** Cadet command center showing pilot ranking, experience points, quick module launchpad, and live flight history table.
- **Key State Variables:** `flightHistory`, `loadingHistory`, `academyStats`.
- **API Uplinks:** Calls `GET /api/flights/history/${user.email}` on mount.

#### 2. 3D Rocket CAD Builder (`src/pages/Builder/Builder.jsx`)
- **Primary Function:** Flagship 3D CAD modeling studio.
- **Three.js Scene Components:**
  - Solid $26 \times 26$ horizontal platform with beveled perimeter apron, launch collar at $Y=0$, 4 umbilical support clamps, 4 laser beacon towers, and concentric alignment rings.
  - Vertical rocket mesh group with base nozzle resting at $Y=0$.
  - 5 Studio Themes: CircuitLab Pro, Cleanroom White, Cape Canaveral, NASA Blueprint, Starbase Amber.
- **Interactive Capabilities:**
  - **360° Spherical Orbit:** Mouse/touch drag controls.
  - **Camera View Presets:** ISO, Front, Side, Top, and Engines.
  - **Floating Drawers:** Left palette drawer (7 categories, 50+ parts) and right inspector drawer (CG/CP stability telemetry).
  - **Modular Staging Stack:** Reorder, duplicate, or delete stages in real-time.
  - **Scratch Rocket Initiator:** Clears active presets and initializes a fresh custom build.

#### 3. Aerospace Components Catalog (`src/pages/Components/Components.jsx`)
- **Primary Function:** Specification browser for modular rocket components and full-scale orbital launch vehicles.
- **Catalog Modes:**
  1. `All Components Library`: Filters 50+ components by category (Nose Cones, Airframes, Fins, Motors, Recovery, Hardware). Features a live Three.js 3D Component Telemetry Inspector and a direct **"Use in Builder"** button.
  2. `Iconic Fleet Models`: High-fidelity 3D models of 17 launch vehicles with X-Ray, turntable, and historical dossiers.
  3. `Comparison Matrix`: Side-by-side metric comparison between any two rockets.

#### 4. Academy Learn Hub (`src/pages/Learn/Learn.jsx`)
- **Primary Function:** Educational masterclass for makers and rocketry students.
- **Curriculum Tracks:**
  1. *Complete Rocket Anatomy:* 8 chapters detailing every component's aerodynamics, materials, and failure modes.
  2. *DIY Build Tutorial:* 9-step practical guide from workspace setup to the backyard string swing test.
  3. *Real Rockets vs Model Rockets:* Multi-staging mechanics, Tsiolkovsky equation, liquid turbopumps, and Falcon 9 reusability.
  4. *Aerospace Glossary & Safety Code:* Searchable technical dictionary and NAR safety code rules.
- **Gamification:** Chapter Reading Mastery cards that award XP and update cadet ranking.

#### 5. Cadet Authentication (`src/pages/Login/Login.jsx`)
- **Primary Function:** Login and registration interface with an interactive 3D Cyber Plexus background (70 animated nodes with proximity lines rendered in Three.js).
- **Resilience:** If the Express API or MongoDB is offline, automatically activates a local mock session so cadets can explore the suite without interruption.

#### 6. Flight Simulator (`src/pages/Simulator/Simulator.jsx`)
- **Primary Function:** Kinematic launch simulator running at 20 Hz.
- **Visuals:** 3D launch pad, rocket ascent, animated exhaust flame plume, dynamic sky-to-space color transition, and parachute deployment.

### 7.3 Shared Context Providers

#### `RocketContext.jsx`
- **Authoritative Data Source:** Manages `rocketName`, `assembly`, and synthesizes physical dimensions to prevent drift between components.
- **History Management:** Provides 30-step undo/redo buffers (`undo`, `redo`, `canUndo`, `canRedo`).
- **Mutation Handlers:** `addComponent`, `removeComponent`, `updateComponent`, `reorderComponent`, `resetAssembly`.

#### `AuthContext.jsx`
- **Session Management:** Stores active cadet user object and JWT in `localStorage`.
- **Uplink Methods:** `login`, `register`, `logout`, `updateXP`.

---

## 8. Core Mathematical, Physical & Aerodynamic Business Logic

All physical computations are centralized in `src/utils/rocketPhysics.js` and `src/pages/Simulator/Simulator.jsx`.

### 8.1 Material Densities
Densities ($\rho$) are specified in grams per cubic centimeter ($\text{g/cm}^3$):

$$\rho_{\text{carbon\_fiber}} = 1.6 \quad \rho_{\text{aluminum}} = 2.7 \quad \rho_{\text{stainless\_steel}} = 7.9$$
$$\rho_{\text{heat\_shield}} = 1.8 \quad \rho_{\text{foam\_orange}} = 0.5 \quad \rho_{\text{gold\_foil}} = 1.4$$
$$\rho_{\text{titanium}} = 4.5 \quad \rho_{\text{paint}} = 1.1 \quad \rho_{\text{kraft\_cardboard}} = 0.7 \quad \rho_{\text{balsa}} = 0.15$$

### 8.2 Mass & Center of Gravity (CG) Calculation

For each component $i$, its mass $m_i$ and longitudinal distance from the nose tip $x_i$ are computed:

1. **Nose Cone:**
   $$m_{\text{nose}} = 0.15 \cdot \pi \cdot R^2 \cdot L \cdot \rho_{\text{nose}} \quad (\text{thin-wall shell approximation})$$
   $$x_{\text{cg, nose}} = 0.66 \cdot L_{\text{nose}}$$

2. **Body Tube Segment:**
   $$m_{\text{tube}} = 2\pi \cdot R \cdot t \cdot L \cdot \rho_{\text{tube}} + m_{\text{extra}}$$
   $$x_{\text{cg, tube}} = x_{\text{station}} + 0.5 \cdot L_{\text{tube}}$$

3. **Fin Set (Trapezoidal / Swept):**
   $$A_{\text{single\_fin}} = \frac{c_r + c_t}{2} \cdot s \quad (\text{where } c_r = \text{root chord}, c_t = \text{tip chord}, s = \text{span})$$
   $$m_{\text{fins}} = A_{\text{single\_fin}} \cdot t_{\text{fin}} \cdot N_{\text{fins}} \cdot \rho_{\text{fin}}$$
   $$x_{\text{cg, fins}} = x_{\text{station}} + z_{\text{offset}} + 0.4 \cdot c_r$$

4. **Rocket Motor Mount:**
   $$m_{\text{motor}} = m_{\text{casing}} + m_{\text{propellant}}$$
   $$x_{\text{cg, motor}} = L_{\text{total}} - 3.0\text{ cm}$$

5. **Vehicle Center of Gravity (CG):**
   $$\bar{X}_{\text{cg}} = \frac{\sum_{i=1}^{n} m_i \cdot x_i}{\sum_{i=1}^{n} m_i}$$

### 8.3 Aerodynamic Center of Pressure (CP) via Barrowman Equations

For a rocket with a single dominant fin set and an ogive nose cone, the Center of Pressure position $X_{\text{cp}}$ from the nose tip is calculated analytically using James Barrowman's method:

$$X_{\text{cp}} = x_{\text{station}} + z_{\text{offset}} + \frac{s_w}{3} \left( \frac{c_r + 2 c_t}{c_r + c_t} \right) + \frac{c_r^2 + c_r c_t + c_t^2}{6(c_r + c_t)}$$

where:
- $x_{\text{station}} + z_{\text{offset}}$: Distance from nose tip to the leading edge of the fin root.
- $s_w$: Sweep length (longitudinal distance the fin leading edge slopes backward).
- $c_r$: Fin root chord length.
- $c_t$: Fin tip chord length.

### 8.4 Static Stability Margin in Calibers

Stability is defined as the separation between CP and CG, non-dimensionalized by the reference body diameter ($2 R_{\text{ref}}$):

$$\text{Stability (calibers)} = \frac{X_{\text{cp}} - X_{\text{cg}}}{2 \cdot R_{\text{ref}}}$$

$$\text{Assessment} = \begin{cases}
\text{'critical'} & \text{if } \text{Stability} < 0.5\text{ cal} \quad (\text{Unstable, will tumble}) \\
\text{'stable'} & \text{if } 0.5 \le \text{Stability} \le 2.5\text{ cal} \quad (\text{Optimal safety envelope}) \\
\text{'marginal'} & \text{if } \text{Stability} > 2.5\text{ cal} \quad (\text{Overstable, susceptible to weathercocking})
\end{cases}$$

### 8.5 Numerical Flight Kinematics (20 Hz Euler Integration)

During simulated flight in `Simulator.jsx`, equations of motion are integrated at $\Delta t = 0.05\text{ s}$:

1. **Atmospheric Density Model:**
   $$\rho(h) = \max\left(0.1, \; 1.22 \cdot \exp\left(-\frac{h}{8000}\right)\right) \quad [\text{kg/m}^3]$$

2. **Aerodynamic Drag Force:**
   $$F_{\text{drag}} = \frac{1}{2} \cdot \rho(h) \cdot v \cdot |v| \cdot C_d \cdot A_{\text{ref}} \quad [\text{N}]$$
   where $C_d \approx 0.42$ and $A_{\text{ref}} = \pi R_{\text{tube}}^2$.

3. **Boost Phase ($t \le t_{\text{burn}}$):**
   Propellant depletes linearly over burn time:
   $$m(t) = m_{\text{structural}} + m_{\text{casing}} + m_{\text{prop, 0}} \cdot \max\left(0, 1 - \frac{t}{t_{\text{burn}}}\right)$$
   $$F_{\text{net}} = T_{\text{motor}} - m(t) \cdot g - F_{\text{drag}}$$
   $$a(t) = \frac{F_{\text{net}}}{m(t)}, \quad v(t+\Delta t) = v(t) + a(t)\Delta t, \quad h(t+\Delta t) = h(t) + v(t)\Delta t$$

4. **Coast Phase ($t > t_{\text{burn}}$ and $v > 0$):**
   $$F_{\text{net}} = -(m_{\text{empty}} \cdot g) - F_{\text{drag}}$$
   $$a(t) = \frac{F_{\text{net}}}{m_{\text{empty}}}, \quad v(t+\Delta t) = v(t) + a(t)\Delta t$$

5. **Apogee Detection:**
   Apogee is triggered when vertical velocity crosses zero ($v \le 0$). Parachute canopy deploys.

6. **Descent Phase ($h > 0$):**
   Velocity is governed by parachute terminal equilibrium:
   $$v(t) = -3.5\text{ m/s}, \quad h(t+\Delta t) = h(t) + v(t)\Delta t$$
   Touchdown occurs when $h \le 0.1\text{ m}$.

---

## 9. Security Architecture & Vulnerability Assessment

### 9.1 Authentication & Authorization
- **Credential Storage:** User passwords are encrypted using `bcryptjs` with an automatic salt generation cost factor of 10 (`bcrypt.genSalt(10)`).
- **Token Signing:** JWT tokens are signed using the `HS256` symmetric algorithm with an expiration duration of 24 hours (`{ expiresIn: '24h' }`).
- **Token Storage:** Tokens are saved to the browser's `localStorage` (`aerolaunch_token`).

### 9.2 Vulnerability & Risk Analysis

| # | Vulnerability / Risk | Severity | Technical Assessment | Recommendation |
|---|---|---|---|---|
| 1 | Hardcoded Default JWT Secret | **High** | `routes/auth.js:7` falls back to `'aerolaunch_super_secret_key_13579'` if `process.env.JWT_SECRET` is unset. | Enforce startup failure in `server.js` if `JWT_SECRET` is missing in production environments. |
| 2 | Unauthenticated Telemetry Save Route | **Medium** | `POST /api/flights/save` accepts any arbitrary `email` without validating the caller's JWT token. | Add a JWT authentication middleware verifying the `Authorization: Bearer <token>` header on flight routes. |
| 3 | Hardcoded Backend URL in AuthContext | **Low** | `AuthContext.jsx` makes direct requests to `http://localhost:5000/api/auth/...` instead of relative paths (`/api/auth/...`). | Change fetch targets to relative paths so requests route cleanly through Vite's proxy and deployment reverse proxies. |
| 4 | Permissive CORS Configuration | **Low** | `backhand/server.js:10` calls `app.use(cors())` with default options, allowing all origins (`*`). | Restrict `origin` in production to specific frontend domains via an environment variable. |
| 5 | Exposure of MongoDB Connection String | **Low** | `server.js:64` returns `mongo_uri` in the public `GET /api/status` endpoint. | Sanitize or remove the `mongo_uri` property from public status responses to prevent leaking internal database hostnames. |

---

## 10. Deployment, Environment Configuration & Containerization

### 10.1 Environment Variables Matrix

The system reads configuration from `.env` at the project root.

| Variable | Required | Default | Example Value | Description |
|---|---|---|---|---|
| `PORT` | No | `5000` | `5000` | Network port for the Express backend server. |
| `MONGODB_URI` | Yes (Prod) | `mongodb://127.0.0.1:27017/aerolaunch` | `mongodb+srv://user:pass@cluster.mongodb.net/aerolaunch` | Connection string for MongoDB (Local or Atlas). |
| `JWT_SECRET` | Yes (Prod) | `'aerolaunch_super_secret_key_13579'` | `d83f98a2e1c94b7280f55...` | 256-bit cryptographic secret for signing authentication tokens. |

### 10.2 Local Installation & Execution

#### Prerequisites:
- Node.js version 18.x or higher
- npm package manager (v9+)
- MongoDB Community Server (v6.0+) running locally on port 27017 (optional; mock fallback handles offline DB)

#### Step 1: Install Backend Dependencies
```bash
cd c:\Users\AE\.gemini\antigravity\scratch\aerolaunch-3d
npm install
```

#### Step 2: Install Frontend Dependencies
```bash
cd frounthand
npm install
```

#### Step 3: Start Services
- **Backend (Port 5000):**
  ```bash
  node backhand/server.js
  ```
- **Frontend (Port 5173):**
  ```bash
  cd frounthand
  npm run dev
  ```

### 10.3 Production Build
```bash
cd frounthand
npm run build
```
The compiled, minified bundle is generated in `frounthand/dist/` (assets, index.html, and CSS).

### 10.4 Recommended Docker Containerization Setup

To containerize the application for production, the following Docker configurations are recommended:

#### `docker-compose.yml` (Recommended Production Stack)
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    container_name: aerolaunch-mongodb
    restart: always
    ports:
      - "27017:27017"
    volumes:
      - aerolaunch_data:/data/db
    environment:
      MONGO_INITDB_DATABASE: aerolaunch

  backend:
    build:
      context: .
      dockerfile: backhand/Dockerfile
    container_name: aerolaunch-backend
    restart: always
    ports:
      - "5000:5000"
    environment:
      PORT: 5000
      MONGODB_URI: mongodb://mongodb:27017/aerolaunch
      JWT_SECRET: ${JWT_SECRET:-production_secure_random_key_replace_me}
    depends_on:
      - mongodb

  frontend:
    build:
      context: ./frounthand
      dockerfile: Dockerfile
    container_name: aerolaunch-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  aerolaunch_data:
```

---

## 11. Testing, Quality Assurance & Verification Results

### 11.1 Verification Audit

1. **Production Build Verification (`npm run build` in `frounthand`):**
   - **Command:** `npx vite build`
   - **Result:** **Exited with code 0 (Pass)**
   - **Modules Transformed:** 1,816 modules
   - **Bundle Output:**
     - `dist/index.html`: `0.48 kB` (gzip: `0.31 kB`)
     - `dist/assets/index-CymSGcCb.css`: `113.78 kB` (gzip: `20.52 kB`)
     - `dist/assets/index-D-oaJKla.js`: `1,051.44 kB` (gzip: `293.32 kB`)
   - **Build Duration:** `1.66s`

2. **Code Quality Linting (`oxlint` in `frounthand`):**
   - **Command:** `npx oxlint`
   - **Result:** **Exited with code 0 (Pass)**
   - **Metrics:** Checked 17 files across 92 rules in `264 ms` using 8 threads.
   - **Findings:** `0 errors`, `102 warnings` (primarily unused imported symbols and state variables).

3. **Backend Service Health Check:**
   - **Endpoint:** `GET http://localhost:5000/api/status`
   - **Status Output:** `status: online`, `database: offline`, `mongo_uri: mongodb://127.0.0.1:27017/aerolaunch`
   - **Verification:** Verified that backend middleware intercepts requests during database disconnection and returns offline-safe mock structures without crashing.

---

## 12. Known Issues, Risks & Technical Debt

1. **Chunk Size Exceeds 500 kB Warning:**
   - *Issue:* `dist/assets/index-D-oaJKla.js` measures `1,051.44 kB` minified.
   - *Cause:* `Three.js` and large static data sets (`rocketEncyclopedia.js` at 79 kB, `rocketPresets.js` at 37 kB) are bundled together into the root entrypoint chunk.
   - *Recommendation:* Introduce dynamic imports (`React.lazy()` / `Suspense`) in `App.jsx` to code-split `/builder`, `/components`, and `/learn`.

2. **Absence of Automated Unit / Integration Test Suites:**
   - *Issue:* The repository lacks test runners (Jest, Vitest, Cypress).
   - *Risk:* Regressions in mathematical functions (`getPhysicalProperties`, Barrowman equations) could go undetected during refactoring.
   - *Recommendation:* Implement a Vitest suite targeting `src/utils/rocketPhysics.js` with verified reference data from OpenRocket.

3. **Hardcoded Port in Client AuthContext:**
   - *Issue:* `AuthContext.jsx` specifies `http://localhost:5000` directly in fetch calls.
   - *Risk:* Deployments on cloud providers where frontend and backend are hosted on separate domains or subpaths will encounter failed authentication requests.
   - *Recommendation:* Convert all fetch calls to relative paths (`/api/auth/...`) or read `import.meta.env.VITE_API_BASE_URL`.

4. **102 Lint Warnings for Unused Variables:**
   - *Issue:* Oxlint flags 102 unused imports and destructured variables across `Components.jsx`, `Builder.jsx`, and `Simulator.jsx`.
   - *Recommendation:* Run an automated cleanup pass to strip unused identifiers and prefix intentionally retained parameters with an underscore (`_`).

---

## 13. Developer Operations & Extension Guide

### 13.1 How to Add a New Rocket Motor
To register a new rocket motor, update `MOTOR_CATALOGUE` in `src/utils/rocketPhysics.js`:

```javascript
export const MOTOR_CATALOGUE = {
  // ... existing motors
  'J350-14W': {
    code: 'J350-14W',
    name: 'AeroTech J350-14W',
    type: 'White Lightning (APCP)',
    thrust: 350.0,          // Average thrust in Newtons (N)
    burnTime: 1.85,         // Burn duration in seconds (s)
    mass: 620,              // Total loaded mass in grams (g)
    propellantMass: 380,    // Propellant mass in grams (g)
    casingMass: 240         // Empty hardware casing mass in grams (g)
  },
};
```

### 13.2 How to Add a New Aerospace Component
To introduce a new component into the Builder and Catalog, add its template object to `COMPONENT_PALETTE` in `src/utils/builderComponents.js`:

```javascript
// Example: Adding an active camera pod
{
  category: 'HARDWARE',
  type: 'Camera Pod',
  name: '4K High-G Flight Camera',
  mass: 25.0,              // Component mass in grams
  zOffset: 15.0,           // Default position down the fuselage (cm)
  material: 'carbon_fiber'
}
```

### 13.3 How to Register a New Rocket Fleet Preset
To add a new pre-assembled rocket model, define it in `ROCKET_PRESETS` in `src/utils/rocketPresets.js` and add its technical dossier to `ROCKET_ENCYCLOPEDIA` in `src/utils/rocketEncyclopedia.js`:

```javascript
{
  id: 'polaris-1',
  name: 'Polaris-1 Research Sounding Rocket',
  description: 'Single-stage solid sounding rocket for suborbital mesosphere research.',
  tags: ['Research', 'Sounding', 'High-Altitude'],
  thumbnail: '🚀',
  assembly: [
    { id: uid('NOSE_CONE'), category: 'NOSE_CONE', type: 'Ogive', name: 'Ogive Nose', radius: 3.5, length: 18.0, material: 'polished_aluminum' },
    { id: uid('BODY_TUBE'), category: 'BODY_TUBE', type: 'Aluminum Tube', name: 'Main Fuselage', radius: 3.5, length: 65.0, material: 'polished_aluminum' },
    { id: uid('FIN_SET'), category: 'FIN_SET', type: '4-Fin Swept', name: 'Cruciform Fins', count: 4, rootChord: 10.0, tipChord: 3.0, span: 6.0, thickness: 0.3, sweepLength: 4.0, zOffset: 55.0, material: 'polished_aluminum' },
    { id: uid('MOTOR_MOUNT'), category: 'MOTOR_MOUNT', type: 'HPR Mount', name: 'AeroTech H180-14W', ...MOTOR_CATALOGUE['H180-14W'] }
  ]
}
```

---

## 14. Cross-Project Interoperability & System Contracts

```mermaid
classDiagram
    class RocketContext {
        +rocketName: String
        +assembly: Array~Component~
        +stats: PhysicalProperties
        +synthesizeRocket(assembly, rocketName)
        +addComponent(template)
        +removeComponent(id)
        +updateComponent(id, params)
        +resetAssembly(presetArray)
    }

    class RocketPhysics {
        +WEB_MATERIALS: Object
        +MOTOR_CATALOGUE: Object
        +getPhysicalProperties(rocket, assembly)
        -_canonicalProperties(rocket)
        -_assemblyProperties(assembly, fallbackMotor, bodyTube)
    }

    class ExpressBackend {
        +POST /api/auth/login
        +POST /api/auth/register
        +POST /api/auth/update-xp
        +POST /api/flights/save
        +GET /api/flights/history/:email
    }

    class MongoDB {
        +users Collection
        +flightlogs Collection
    }

    RocketContext --> RocketPhysics : passes assembly & dimensions
    RocketContext ..> ExpressBackend : syncs session & flight results
    ExpressBackend --> MongoDB : queries & persists BSON documents
```

### 14.1 Anti-Drift Fuselage Contract
To prevent mathematical divergence across modules, `synthesizeRocket()` in `src/context/RocketContext.jsx` acts as the single authoritative source for structural dimensions:
- `aftRadius`
- `totalTubeLen`
- `avgWallThickness`

`getPhysicalProperties()` receives the synthesized body tube directly, ensuring that CAD rendering, Barrowman CP equations, and flight kinematics always calculate with identical geometry.

### 14.2 Motor Mount Cartridge Contract
A `MOTOR_MOUNT` assembly item carries cartridge fields directly:
- `code`, `thrust`, `burnTime`, `mass`, `propellantMass`, `casingMass`.
- When swapping a motor, `updateComponent(id, { ...MOTOR_CATALOGUE['D12-5'] })` updates the cartridge data directly on the item.
- `_assemblyProperties` checks `motorItem?.thrust != null` rather than bare object truthiness, guaranteeing that motor clustering and propellants are accounted for during mass and moment integration.

---

*End of Technical Documentation — AeroLaunch 3D*
