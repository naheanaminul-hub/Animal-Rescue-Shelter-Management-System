# Animal Rescue & Shelter Management System — Project Backlog

> **Incremental Module-by-Module Development Tracker**
> Check (`[x]`) or uncheck (`[ ]`) tasks as you complete each sprint to track overall progress.

**Tech Stack:**
- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MySQL (`mysql2`) / Supabase PostgreSQL (`pg`)
- **Authentication:** JWT (`jsonwebtoken`, `bcryptjs`)
- **Image Storage:** Cloudinary (`cloudinary`, `multer`)
- **AI / Image Matching:** Python, Flask, OpenCV

---

## 1. Project File Tree

```text
Animal-Rescue-Shelter-Management-System/
├── README.md                            # Setup, architecture & run instructions
├── render.yaml                          # Render Blueprint for Backend & Python AI Service
├── .gitignore                           # Global ignore rules (Node, Python, env)
├── Documentation/                       # Project docs, SRS & sprint tracker
│   ├── BACKLOG.md                       # Master backlog, features & sprint tracker
│   ├── DEPLOYMENT_INFINITYFREE_SUPABASE.md # Step-by-step InfinityFree + Render + Supabase guide
│   ├── Software Requerment engineering srs.md
│   └── about project.md
│
├── database/                            # MySQL & Supabase PostgreSQL schema/seed scripts
│   ├── schema.sql                       # Local MySQL schema (10 tables)
│   ├── supabase_schema.sql              # Supabase PostgreSQL schema (10 tables + triggers)
│   └── seeds/
│       ├── seed.sql                     # Local MySQL demo seed script
│       └── supabase_seed.sql            # Supabase PostgreSQL demo seed script
│
├── backend/                             # Node.js + Express.js REST API
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js                    # Server bootstrap & DB health check
│       ├── app.js                       # Express app, middlewares & route mounting
│       ├── config/
│       │   ├── db.js                    # MySQL connection pool
│       │   ├── initDb.js                # Database schema initializer script
│       │   ├── seedAdmin.js             # Default local admin seeder script
│       │   ├── seedDb.js                # Full demo dataset seeder script
│       │   └── cloudinary.js            # Cloudinary configuration
│       ├── middlewares/
│       │   ├── auth.middleware.js       # JWT authentication & role authorization
│       │   ├── error.middleware.js      # 404 & global error handler
│       │   ├── upload.middleware.js     # Multer image upload handler
│       │   └── validate.middleware.js   # Request sanitization & ID validation
│       ├── utils/
│       │   └── response.js              # Standardized JSON API response helper
│       └── modules/                     # Feature-based modular architecture
│           ├── auth/                    # Sprint 2: Register, Login, JWT
│           │   ├── auth.routes.js
│           │   ├── auth.controller.js
│           │   └── auth.model.js
│           ├── users/                   # Sprint 2: User profiles & roles
│           │   ├── users.routes.js
│           │   ├── users.controller.js
│           │   └── users.model.js
│           ├── lost-found/              # Sprint 3: Missing & Found animal posts
│           │   ├── lostFound.routes.js
│           │   ├── lostFound.controller.js
│           │   └── lostFound.model.js
│           ├── ai-matching/             # Sprint 4: Bridge to Python OpenCV service
│           │   ├── aiMatching.routes.js
│           │   └── aiMatching.controller.js
│           ├── ownership-claims/        # Sprint 4: Pet ownership verification
│           │   ├── claims.routes.js
│           │   ├── claims.controller.js
│           │   └── claims.model.js
│           ├── adoptions/               # Sprint 5: Adoption listings & requests
│           │   ├── adoptions.routes.js
│           │   ├── adoptions.controller.js
│           │   └── adoptions.model.js
│           ├── marketplace/             # Sprint 6: Pet marketplace listings
│           │   ├── marketplace.routes.js
│           │   ├── marketplace.controller.js
│           │   └── marketplace.model.js
│           ├── rescues/                 # Sprint 7: Rescue reporting & dispatch
│           │   ├── rescues.routes.js
│           │   ├── rescues.controller.js
│           │   └── rescues.model.js
│           ├── shelters/                # Sprint 8: Shelter & animal records
│           │   ├── shelters.routes.js
│           │   ├── shelters.controller.js
│           │   └── shelters.model.js
│           ├── medical-records/         # Sprint 8: Vaccinations & treatments
│           │   ├── medical.routes.js
│           │   ├── medical.controller.js
│           │   └── medical.model.js
│           └── admin/                   # Sprint 9: Admin stats & moderation
│               ├── admin.routes.js
│               ├── admin.controller.js
│               └── admin.model.js
│
├── frontend/                            # React.js + Vite + Tailwind CSS
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── .env.production.example          # Production API URL template for InfinityFree build
│   ├── public/
│   │   ├── .htaccess                    # Apache SPA rewrite rules for InfinityFree htdocs/
│   │   ├── favicon.svg                  # Custom PetHaven kitten & puppy favicon
│   │   └── images/                      # Custom cat photography assets
│   └── src/
│       ├── main.jsx                     # React root entry
│       ├── App.jsx                      # App routing
│       ├── index.css                    # Tailwind CSS directives
│       ├── api/
│       │   └── axios.js                 # Axios instance with JWT interceptor
│       ├── context/
│       │   ├── AuthContext.jsx          # Global authentication state
│       │   └── ToastContext.jsx         # Global toast notifications
│       ├── components/
│       │   ├── common/                  # Reusable UI components
│       │   │   ├── PetHavenLogo.jsx     # Custom illustrated PetHaven logo & wordmark
│       │   │   ├── ProtectedRoute.jsx   # Auth & role-based route guard
│       │   │   └── DetailPageSkeleton.jsx # Shimmer loading skeleton for detail pages
│       │   └── layout/
│       │       ├── MainLayout.jsx       # Page wrapper (Navbar + Content + Footer)
│       │       ├── Navbar.jsx           # Top navigation bar
│       │       └── Footer.jsx           # Footer
│       ├── pages/
│       │   ├── HomePage.jsx             # Landing page & module overview
│       │   └── NotFoundPage.jsx         # 404 fallback page
│       └── features/                    # Modular frontend feature folders
│           ├── auth/                    # Sprint 2
│           │   ├── LoginPage.jsx
│           │   ├── RegisterPage.jsx
│           │   └── ProfilePage.jsx
│           ├── lost-found/              # Sprint 3
│           │   ├── LostFoundFeedPage.jsx
│           │   ├── LostFoundFormPage.jsx
│           │   ├── LostFoundDetailPage.jsx
│           │   ├── LostFoundCard.jsx
│           │   └── AiMatchesPanel.jsx
│           ├── claims/                  # Sprint 4
│           │   ├── OwnershipClaimModal.jsx
│           │   └── ClaimsDashboardPage.jsx
│           ├── adoptions/               # Sprint 5
│           │   ├── AdoptionGalleryPage.jsx
│           │   ├── AdoptionAnimalCard.jsx
│           │   ├── AdoptionDetailPage.jsx
│           │   ├── MyAdoptionRequestsPage.jsx
│           │   ├── AdoptionManagePage.jsx
│           │   └── AnimalListingModal.jsx
│           ├── marketplace/             # Sprint 6
│           │   ├── MarketplaceBrowsePage.jsx
│           │   ├── MarketplaceCard.jsx
│           │   ├── MarketplaceFormPage.jsx
│           │   └── MarketplaceDetailPage.jsx
│           ├── rescues/                 # Sprint 7
│           │   ├── RescueHubPage.jsx
│           │   ├── ReportRescuePage.jsx
│           │   └── RescueStatusTimeline.jsx
│           ├── shelters/                # Sprint 8
│           │   ├── SheltersDashboardPage.jsx
│           │   ├── ShelterModal.jsx
│           │   └── ShelterAnimalModal.jsx
│           ├── medical/                 # Sprint 8
│           │   ├── MedicalRecordsPage.jsx
│           │   └── MedicalRecordModal.jsx
│           └── admin/                   # Sprint 9
│               ├── AdminDashboardPage.jsx
│               ├── AdminOverviewSection.jsx
│               ├── AdminDataTable.jsx
│               └── AdminConfirmModal.jsx
│
└── ai-service/                          # Python + OpenCV Image Matching Service
    ├── requirements.txt
    ├── requirements-render.txt          # Headless OpenCV + Gunicorn for Render Linux deploy
    ├── .env.example
    ├── app.py                           # Flask API (/health, /api/match)
    └── services/
        └── image_matcher.py             # OpenCV feature & histogram matching logic
```

---

## 2. All Project Features

| # | Feature Module | Description | Planned Sprint |
|---|---|---|---|
| 1 | **User Management** | User registration, login (JWT), role-based access (`user`, `volunteer`, `shelter_staff`, `admin`), and profile management. | Sprint 2 |
| 2 | **Lost & Found** | Post missing or found animals with photos (Cloudinary), last-seen location, date, species/breed details, and search/filter. | Sprint 3 |
| 3 | **AI-Based Image Matching** | Compare missing and found animal images using Python & OpenCV to suggest likely matches with similarity scores. | Sprint 4 |
| 4 | **Ownership Claim** | Allow pet owners to submit ownership claims with supporting proof and verify/approve claims securely. | Sprint 4 |
| 5 | **Animal Adoption** | Browse adoptable animals with filters, view profiles, submit adoption requests, and manage approval workflows. | Sprint 5 |
| 6 | **Pet Marketplace** | Create, edit, browse, and search pet listings shared by community users. | Sprint 6 |
| 7 | **Rescue Management** | Report injured, abandoned, or homeless animals with photo & location, assign volunteers, and track rescue status. | Sprint 7 |
| 8 | **Shelter Management** | Maintain shelter records, animal intake/occupancy details, and current status of sheltered animals. | Sprint 8 |
| 9 | **Medical Records** | Track animal vaccinations, treatments, vet notes, and upcoming medical schedules. | Sprint 8 |
| 10 | **Admin Dashboard** | Centralized dashboard for administrators to manage users, animals, adoption/claim requests, rescue reports, and system metrics. | Sprint 9 |

---

## 3. Sprint-by-Sprint Modular Development Plan

### Sprint 1: Project Initialization & Core Setup
*Goal: Establish the monorepo structure, base configurations, starter services, and database foundation.*

- [x] Create root project documentation (`BACKLOG.md`, `README.md`) and `.gitignore`
- [x] Initialize **Backend** (`Node.js` + `Express.js`) with `package.json`, `.env.example`, modular folder structure, MySQL pool config, Cloudinary config, error middleware, and `/api/health` endpoint
- [x] Initialize **Frontend** (`React.js` + `Vite` + `Tailwind CSS`) with `package.json`, Tailwind config, React Router, Axios API client, `AuthContext` skeleton, base layout (`Navbar`, `Footer`, `MainLayout`), and starter `HomePage`
- [x] Initialize **AI Service** (`Python` + `Flask` + `OpenCV`) with `requirements.txt`, `.env.example`, `/health` endpoint, and `image_matcher.py` skeleton
- [x] Initialize **Database** folder with `database/schema.sql` base setup
- [x] Install local dependencies (`backend`, `frontend`, `ai-service`) and verify all 3 services run locally
- [ ] Configure local `.env` files (MySQL credentials, JWT secret, Cloudinary keys)

---

### Sprint 2: User Management & Authentication (JWT)
*Goal: Complete user accounts, secure authentication, role-based access, and profile management.*

- [x] Design & add `users` table to `database/schema.sql` (id, name, email, password_hash, phone, address, avatar_url, role, status, timestamps)
- [x] Backend: Implement `auth` module (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) with `bcryptjs` & JWT
- [x] Backend: Complete `auth.middleware.js` (`verifyToken` and `authorizeRoles`)
- [x] Backend: Implement `users` module (`GET/PUT /api/users/profile`, password update)
- [x] Frontend: Build `AuthContext` state persistence (token storage, auto-fetch current user, logout)
- [x] Frontend: Build Login, Register, and Profile Management pages
- [x] Frontend: Add `ProtectedRoute` wrapper for authenticated & role-restricted routes

---

### Sprint 3: Lost & Found Module + Cloudinary Upload
*Goal: Enable users to post, browse, and filter missing and found animal reports with photos.*

- [x] Design & add `lost_found_posts` table to `database/schema.sql`
- [x] Backend: Configure `multer` + Cloudinary upload middleware for animal images
- [x] Backend: Implement `lost-found` module CRUD APIs (`POST`, `GET` with filters/search, `GET /:id`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id`)
- [x] Frontend: Build Lost & Found feed page with Lost/Found tabs, species & location filters
- [x] Frontend: Build Create/Edit Lost & Found Report form with image upload preview
- [x] Frontend: Build Lost & Found Post Detail page

---

### Sprint 4: AI-Based Image Matching (Python + OpenCV) & Ownership Claim
*Goal: Match missing and found pet photos automatically and allow verified pet claims.*

- [x] AI Service: Implement OpenCV image comparison (`ORB` keypoint matching + HSV color histogram similarity) in `ai-service/services/image_matcher.py`
- [x] AI Service: Expose `POST /api/match` accepting target image URL and candidate image URLs, returning ranked similarity scores
- [x] Backend: Implement `ai-matching` module to fetch opposite-type active posts (Lost vs. Found) and query the Python AI service
- [x] Design & add `ownership_claims` table to `database/schema.sql`
- [x] Backend: Implement `ownership-claims` module (submit claim with proof, view claims, verify/approve/reject claim, auto-mark post as resolved)
- [x] Frontend: Add "Find AI Matches" panel on Lost & Found detail pages showing percentage match cards
- [x] Frontend: Build Ownership Claim submission modal/form and Claim Review dashboard for post owners/admins

---

### Sprint 5: Animal Adoption Module
*Goal: Allow shelters/admins to list adoptable animals and users to submit and track adoption requests.*

- [x] Design & add `adoption_animals` and `adoption_requests` tables to `database/schema.sql`
- [x] Backend: Implement `adoptions` module (list/filter adoptable animals, create/update listing, submit adoption request, review/approve/reject request)
- [x] Frontend: Build Adoption Gallery page with filters (species, breed, age, gender, status)
- [x] Frontend: Build Animal Adoption Detail page with "Request Adoption" form
- [x] Frontend: Build "My Adoption Requests" tracking page for users

---

### Sprint 6: Pet Marketplace Module
*Goal: Provide a community marketplace to post and browse pet listings.*

- [x] Design & add `marketplace_listings` table to `database/schema.sql`
- [x] Backend: Implement `marketplace` module CRUD APIs with search, category/species filter, price range filter, and image upload
- [x] Frontend: Build Pet Marketplace browse page with search and filters
- [x] Frontend: Build Create/Edit Pet Listing form
- [x] Frontend: Build Listing Detail page with seller contact details and listing status management

---

### Sprint 7: Rescue Management Module
*Goal: Enable rapid reporting of injured, abandoned, or homeless animals and volunteer rescue tracking.*

- [x] Design & add `rescue_reports` table to `database/schema.sql` (location, severity, description, photo, status, assigned volunteer)
- [x] Backend: Implement `rescues` module (submit rescue report, list reports, assign volunteer/rescuer, update status: `reported` → `dispatched` → `rescued` → `closed`)
- [x] Frontend: Build "Report a Rescue" emergency form with photo & location details
- [x] Frontend: Build Rescue Operations board for volunteers/staff to claim and update rescue cases
- [x] Frontend: Build Reporter status tracking view

---

### Sprint 8: Shelter Management & Medical Records Module
*Goal: Maintain shelter inventory, animal records, vaccinations, and treatment logs.*

- [x] Design & add `shelters`, `shelter_animals`, and `medical_records` tables to `database/schema.sql`
- [x] Backend: Implement `shelters` module (manage shelters, animal intake, capacity tracking, link rescued animals to shelters)
- [x] Backend: Implement `medical-records` module (add/edit/view vaccination & treatment records per animal, upcoming vaccination reminders)
- [x] Frontend: Build Shelter Management dashboard (shelter list, occupancy stats, sheltered animals directory)
- [x] Frontend: Build Medical Records view & form (vaccination history, treatment notes, vet details)

---

### Sprint 9: Admin Dashboard & System Moderation
*Goal: Give administrators full visibility and control over users, animals, requests, and reports.*

- [x] Backend: Implement `admin` module (platform KPI summary stats, user role & status management, moderation queues for posts/claims/adoptions/marketplace/rescues)
- [x] Frontend: Build Admin Dashboard layout with sidebar navigation and overview metric cards
- [x] Frontend: Build Admin management tables (Users, Lost & Found, Claims, Adoptions, Marketplace, Rescues, Shelters)
- [x] Frontend: Add approve/reject/delete/role-update actions with confirmation prompts

---

### Sprint 10: Polish, Validation, Testing & Deployment Prep
*Goal: Finalize quality, security, seed data, and presentation readiness.*

- [x] Add request validation across all backend routes and improve error messages
- [x] Add toast notifications, loading skeletons, and responsive mobile polish across all frontend pages
- [x] Create `database/seeds/seed.sql` with realistic sample data for demo presentation
- [x] Perform end-to-end testing of all 10 feature modules including OpenCV AI image matching
- [x] Finalize `README.md` with API reference, screenshots, and deployment guide
