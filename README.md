# PawRescue BD — Animal Rescue & Shelter Management System

A full-stack, modular web platform connecting pet owners, rescue volunteers, animal shelters, and administrators across Bangladesh for emergency rescue coordination, lost-and-found recovery powered by **Python + OpenCV AI image matching**, verified pet ownership claims, adoption workflows, community pet listings, and veterinary medical tracking.

---

## Key Features (10 Integrated Modules)

1. **User Management & Role-Based Auth (JWT):** Registration, login, profile & password management, and role guards (`user`, `volunteer`, `shelter_staff`, `admin`) with account status control (`active`, `suspended`, `banned`).
2. **Lost & Found Pet Board:** Publish missing or found animal alerts with photo uploads (Cloudinary with local dev fallback), location, breed, reward, and multi-criteria search/filtering.
3. **AI-Based Image Matching (Python + OpenCV):** Compares missing vs. found animal photos using **ORB keypoint matching**, **multi-region HSV color histograms**, and **structural gradient correlation**, returning ranked `0–100%` similarity scores and confidence tiers.
4. **Ownership Claims & Verification:** Structured proof submission (story, identifying marks, proof photo) and transactional approval that automatically marks the pet report as reunited and closes competing claims.
5. **Animal Adoption System:** Filterable adoption gallery (`species`, `breed`, `age`, `gender`, `status`, `vaccinated`), detailed pet profiles, online adoption applications, personal request tracker with cancellation, and shelter/admin review dashboard with row-locked approval protection.
6. **Pet Marketplace:** Community listings for pets, food, accessories, and care supplies with BDT price range filters, sorting, seller contact details, and status management (`active`, `sold`, `inactive`).
7. **Emergency Rescue Management:** Severity-prioritized rescue reporting (`low`, `medium`, `high`, `critical`), atomic volunteer claim/dispatch queue, responder assignment, and live 4-stage progress tracking (`reported → dispatched → rescued → closed`).
8. **Shelter Management:** Partner shelter directory with live occupancy/capacity enforcement, animal intake, and direct linking from rescued cases into shelter wards.
9. **Medical Records & Vaccination Reminders:** Complete veterinary logs (vaccinations, treatments, surgeries, checkups) with automated **overdue** and **upcoming (30-day)** booster reminders.
10. **Admin Dashboard & System Moderation:** Dedicated SaaS-style admin console (`/admin`) with real-time KPI cards, paginated moderation tables across all 7 domains, user role/ban controls, shelter verification, and confirmation modals with audit notes.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, React Router v7, Axios, Lucide Icons |
| **Backend API** | Node.js, Express.js, `mysql2`, `bcryptjs`, `jsonwebtoken`, `multer`, Cloudinary SDK |
| **Database** | MySQL / MariaDB (`mysql2`, local dev) & Supabase PostgreSQL (`pg`, cloud deploy) |
| **AI Service** | Python 3.11+, Flask, OpenCV (`opencv-python`), NumPy, Requests |

---

## Project Structure

```text
Animal-Rescue-Shelter-Management-System/
├── render.yaml                   # Free Render Blueprint (Backend + Python AI Service)
├── Documentation/
│   ├── BACKLOG.md                # Full file tree, feature matrix & Sprint 1–10 tracker
│   └── DEPLOYMENT_INFINITYFREE_SUPABASE.md # Step-by-step InfinityFree + Render + Supabase guide
├── database/
│   ├── schema.sql                # Local MySQL 10-table schema
│   ├── supabase_schema.sql       # Supabase PostgreSQL 10-table schema
│   └── seeds/
│       ├── seed.sql              # Local MySQL Bangladesh demo dataset
│       └── supabase_seed.sql     # Supabase PostgreSQL Bangladesh demo dataset
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── app.js                # Express app, security headers, global validation & routes
│       ├── server.js             # Server bootstrap & DB connection test
│       ├── config/               # db.js, cloudinary.js, initDb.js, seedDb.js, seedAdmin.js
│       ├── middlewares/          # auth, upload, validate, error middlewares
│       ├── utils/                # response.js standardized JSON helpers
│       └── modules/              # auth, users, lost-found, ai-matching, ownership-claims,
│                                 # adoptions, marketplace, rescues, shelters, medical-records, admin
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── App.jsx               # Code-split lazy routes & ProtectedRoute guards
│       ├── api/axios.js          # Axios client with automatic JWT attachment
│       ├── context/              # AuthContext, ToastContext
│       ├── components/           # Navbar, Footer, MainLayout, ProtectedRoute, DetailPageSkeleton
│       ├── pages/                # HomePage, NotFoundPage
│       └── features/             # auth, lost-found, claims, adoptions, marketplace,
│                                 # rescues, shelters, medical, admin
└── ai-service/
    ├── requirements.txt
    ├── .env.example
    ├── app.py                    # Flask API (/health, /api/match)
    └── services/
        └── image_matcher.py      # OpenCV ORB + HSV histogram + structural similarity engine
```

---

## Environment Variables

Copy each `.env.example` to `.env` before running locally:

| Service | Template | Key Variables |
|---|---|---|
| **Backend** | `backend/.env.example` | `PORT`, `CLIENT_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_*`, `AI_SERVICE_URL` |
| **Frontend** | `frontend/.env.example` | `VITE_API_BASE_URL` |
| **AI Service** | `ai-service/.env.example` | `PORT`, `FLASK_DEBUG` |

> **Image Storage Note:** When `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are set in `backend/.env`, images upload directly to Cloudinary. When unset locally, the backend seamlessly falls back to local storage served under `/uploads`.

---

## Local Setup & Quick Start

### 1. Prerequisites
- Node.js 18+ and npm
- MySQL 8+ or MariaDB 10.6+
- Python 3.10+ with `pip`

### 2. Backend & Database Setup
```powershell
cd backend
Copy-Item .env.example .env
# Edit backend/.env with your MySQL credentials and JWT_SECRET
npm install

# Initialize database schema (creates animal_rescue_db and all 10 tables)
npm run db:init

# Optional: load realistic Bangladesh demo records & accounts
npm run db:seed

# Start development API server (http://localhost:5000)
npm run dev
```

### 3. Frontend Setup
```powershell
cd frontend
Copy-Item .env.example .env
npm install

# Start Vite dev server (http://localhost:5173)
npm run dev
```

### 4. Python OpenCV AI Service Setup
```powershell
cd ai-service
Copy-Item .env.example .env
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Start Flask OpenCV service (http://localhost:8000)
python app.py
```

### Demo Accounts (after `npm run db:seed`)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@pawrescuebd.org` | `Admin@123` |
| **Shelter Staff (Dhaka)** | `shelter.dhaka@pawrescuebd.org` | `Demo@123` |
| **Shelter Staff (Chattogram)** | `shelter.ctg@pawrescuebd.org` | `Demo@123` |
| **Rescue Volunteer** | `volunteer.rafi@pawrescuebd.org` | `Demo@123` |
| **Adopter / User** | `adopter.nadia@pawrescuebd.org` | `Demo@123` |
| **Pet Owner / User** | `owner.tanvir@pawrescuebd.org` | `Demo@123` |

---

## API Reference

Base URL: `http://localhost:5000/api` · Auth Header: `Authorization: Bearer <token>`

### System & Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Backend health check |
| `POST` | `/auth/register` | Public | Register (`user`, `volunteer`, or `shelter_staff`) |
| `POST` | `/auth/login` | Public | Authenticate & receive JWT |
| `GET` | `/auth/me` | Auth | Fetch current authenticated user |
| `GET/PUT` | `/users/profile` | Auth | View or update profile info |
| `PUT` | `/users/password` | Auth | Update account password |

### Lost & Found + AI Matching + Ownership Claims
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/lost-found` | Public | List/filter reports (`type`, `species`, `location`, `status`, `search`, pagination) |
| `GET` | `/lost-found/mine` | Auth | List current user's reports |
| `GET` | `/lost-found/:id` | Public | View single report details |
| `POST/PUT` | `/lost-found`, `/lost-found/:id` | Auth / Owner | Create or edit report (`multipart/form-data` image upload) |
| `PATCH/DELETE` | `/lost-found/:id/status`, `/:id` | Owner / Admin | Toggle `active`/`resolved` or delete report |
| `GET` | `/ai-matching/health` | Public | Check Python OpenCV service status |
| `GET` | `/ai-matching/lost-found/:postId` | Public | Run OpenCV photo comparison against opposite-type active reports |
| `POST` | `/claims` | Auth | Submit ownership claim with optional proof photo |
| `GET` | `/claims`, `/claims/post/:postId` | Auth | List incoming/submitted claims & per-post claims |
| `PATCH/DELETE` | `/claims/:id/review`, `/:id` | Owner / Admin / Claimant | Approve/reject claim (auto-resolves post) or withdraw pending claim |

### Animal Adoption
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/adoptions/animals` | Public | Browse/filter gallery (`species`, `breed`, `age_group`, `gender`, `status`, `vaccinated`) |
| `GET` | `/adoptions/animals/:id` | Public | View animal profile |
| `GET/POST/PUT/DELETE` | `/adoptions/animals/manage`, `/animals`, `/animals/:id` | Shelter Staff / Admin | Manage adoptable animal listings |
| `POST` | `/adoptions/requests` | Auth | Submit adoption application (duplicate-protected) |
| `GET` | `/adoptions/requests/mine` | Auth | View personal adoption applications |
| `PATCH` | `/adoptions/requests/:id/cancel` | Applicant | Cancel a pending adoption application |
| `GET/PATCH` | `/adoptions/requests`, `/requests/:id/review` | Shelter Staff / Admin | Review/approve/reject applications (row-locked atomic adoption) |

### Pet Marketplace
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/marketplace` | Public | Browse/filter (`category`, `species`, `minPrice`, `maxPrice`, `search`, `sort`) |
| `GET` | `/marketplace/mine`, `/marketplace/:id` | Auth / Public | Seller/admin listings & listing details |
| `POST/PUT/PATCH/DELETE` | `/marketplace`, `/:id`, `/:id/status` | Auth / Seller / Admin | Create, edit, mark `sold`/`inactive`/`active`, or delete |

### Rescue Management
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/rescues` | Auth | Report emergency rescue (`severity`, `location`, `landmark`, photo) |
| `GET` | `/rescues/mine` | Auth | Track own submitted rescue reports |
| `GET` | `/rescues`, `/rescues/responders` | Volunteer / Staff / Admin | Operations queue sorted by status & severity |
| `PATCH` | `/rescues/:id/assign`, `/:id/status` | Volunteer / Staff / Admin | Atomic claim/dispatch & lifecycle updates (`reported → dispatched → rescued → closed`) |
| `DELETE` | `/rescues/:id` | Reporter (pre-dispatch) / Admin | Remove rescue report |

### Shelters & Medical Records
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/shelters`, `/shelters/:id`, `/shelters/animals/directory` | Public | Partner shelters with live occupancy & sheltered animals directory |
| `POST/PUT/DELETE` | `/shelters`, `/shelters/:id` | Shelter Staff / Admin | Create, update, or remove shelters |
| `POST/PUT/DELETE` | `/shelters/animals`, `/shelters/animals/:id` | Shelter Staff / Admin | Shelter animal intake (enforces capacity & links rescued cases) |
| `GET` | `/medical-records`, `/medical-records/reminders` | Auth | Medical/vaccination logs & automated upcoming/overdue reminders |
| `POST/PUT/DELETE` | `/medical-records`, `/medical-records/:id` | Shelter Staff / Admin | Add, update, or delete veterinary records |

### Admin Dashboard (`/api/admin/*` — Strictly `admin` Role Only)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin/stats` | Aggregated platform KPIs across all 7 domains |
| `GET/PATCH/DELETE` | `/admin/users`, `/:id/role`, `/:id/status`, `/:id` | User search, role changes, suspend/ban/activate, delete |
| `GET/PATCH/DELETE` | `/admin/lost-found`, `/claims`, `/adoptions`, `/marketplace`, `/rescues` | Paginated moderation queues, approve/reject/status updates, delete |
| `GET/PATCH/DELETE` | `/admin/shelters`, `/:id/verify`, `/:id/status`, `/:id` | Shelter verification (`Verify`/`Unverify`), status updates, delete |

### Python OpenCV Microservice (`http://localhost:8000`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Returns service status and active OpenCV version |
| `POST` | `/api/match` | Accepts `{ target_url, candidates: [{ id, image_url }], min_score, limit }` and returns ranked similarity scores |

---

## Screenshots

Save captured screenshots under `Documentation/screenshots/` to display them here:

| Page | Path |
|---|---|
| Landing Page | `Documentation/screenshots/home.png` |
| Lost & Found + AI Matching | `Documentation/screenshots/lost-found-ai.png` |
| Adoption Gallery | `Documentation/screenshots/adoptions.png` |
| Emergency Rescue Board | `Documentation/screenshots/rescues.png` |
| Shelters & Medical Reminders | `Documentation/screenshots/shelters-medical.png` |
| Admin Moderation Console | `Documentation/screenshots/admin-dashboard.png` |

---

## Deployment Guide

### Free Cloud Stack: InfinityFree (Frontend) + Render (Backend & AI) + Supabase (PostgreSQL)

Follow the complete step-by-step guide in [`Documentation/DEPLOYMENT_INFINITYFREE_SUPABASE.md`](Documentation/DEPLOYMENT_INFINITYFREE_SUPABASE.md):

1. **Database (Supabase PostgreSQL):**
   - Run `database/supabase_schema.sql` (and optionally `database/seeds/supabase_seed.sql`) inside Supabase SQL Editor.
   - Copy the **IPv4 Session Pooler** `DATABASE_URL` (`*.pooler.supabase.com`) for Render.
2. **Backend & Python OpenCV AI Service (Render Blueprint — `render.yaml`):**
   - Connect this GitHub repository to Render via **New + → Blueprint** to auto-provision both `pawrescue-ai` (`ai-service/requirements-render.txt` + `gunicorn`) and `pawrescue-backend` (`DB_CLIENT=postgres`, `DATABASE_URL`, `CLOUDINARY_*`, `CLIENT_URL`).
3. **Frontend SPA on InfinityFree (`htdocs/`):**
   - Copy `frontend/.env.production.example` to `frontend/.env.production` with your live Render backend URL (`VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`).
   - Run `npm run build` in `frontend/` and upload everything inside `frontend/dist/` (including `.htaccess`, `index.html`, and `assets/`) directly into InfinityFree's `htdocs/` folder.
