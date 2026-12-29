# Deployment Guide — InfinityFree + Render + Supabase (100% Free)

This guide explains how to deploy **PawRescue BD** online completely free using:
- **Frontend:** InfinityFree (`pethaven.wuaze.com` — static build inside `htdocs/`)
- **Database:** Supabase (Managed PostgreSQL)
- **Backend API (Node.js) + AI Service (Python OpenCV):** Render.com (Free Web Services)
- **Image Uploads:** Cloudinary (Free Tier)

---

## Architecture Overview

```text
Browser (https://pethaven.wuaze.com)
   │  Static React Build (frontend/dist/* + .htaccess on InfinityFree htdocs/)
   ▼
Backend REST API (https://pawrescue-backend.onrender.com/api)
   ├──► Supabase PostgreSQL (Session Pooler IPv4 DATABASE_URL)
   ├──► Python OpenCV AI Service (https://pawrescue-ai.onrender.com)
   └──► Cloudinary (Persistent Animal Photos)
```

---

## Step 1: Set Up Supabase Database (PostgreSQL)

1. Go to [https://supabase.com](https://supabase.com) and create a new project (choose a close region like **Singapore**).
2. Save your **Database Password** carefully (avoid `@`, `#`, `%`, `/` in the password, or URL-encode them).
3. Open **SQL Editor** in the left sidebar → click **New query**:
   - Paste the full contents of `database/supabase_schema.sql` and click **Run**.
   - Confirm you see **Success. No rows returned** (all 10 tables are now created).
4. Optional demo data (recommended for testing/presentation):
   - Open a **New query** in SQL Editor, paste `database/seeds/supabase_seed.sql`, and click **Run**.
5. Copy your **IPv4-compatible Pooler URI** (critical for Render Free Tier):
   - Click the **Connect** button at the top of your Supabase project dashboard.
   - Select **Session pooler** (or **Transaction pooler**) — make sure the host contains `.pooler.supabase.com` (do **not** use the Direct IPv6-only host on Render free tier).
   - Copy the URI and replace `[YOUR-PASSWORD]` with your real database password:
     ```text
     postgresql://postgres.<project-ref>:<YOUR-PASSWORD>@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
     ```

---

## Step 2: Set Up Free Cloudinary Account (for Photo Uploads)

> Render free web services reset local disk storage on sleep/redeploy, so Cloudinary is strongly recommended for pet photos.

1. Create a free account at [https://cloudinary.com](https://cloudinary.com).
2. From the Cloudinary Dashboard, copy:
   - `Cloud Name`
   - `API Key`
   - `API Secret`

---

## Step 3: Deploy Backend & AI Service on Render (Free)

1. Go to [https://render.com](https://render.com) and sign in with GitHub.
2. Click **New +** → **Blueprint** → select your GitHub repository (`Animal-Rescue-Shelter-Management-System`).
3. Render automatically reads `render.yaml` and creates two free services:
   - `pawrescue-ai` (Python + OpenCV)
   - `pawrescue-backend` (Node.js + Express)
4. When prompted for environment variables on `pawrescue-backend`:
   - `DATABASE_URL`: paste your **Supabase Session Pooler URI** from Step 1.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: paste from Step 2.
   - `AI_SERVICE_URL`: temporarily leave blank or set to `https://pawrescue-ai.onrender.com` (then confirm the exact URL after `pawrescue-ai` finishes deploying).
   - `CLIENT_URL`: already pre-filled with `https://pethaven.wuaze.com,http://pethaven.wuaze.com,http://localhost:5173`.
5. Wait until both services show **Live**:
   - Test AI service: `https://<your-ai-service>.onrender.com/health`
   - Test Backend API: `https://<your-backend-service>.onrender.com/api/health`

---

## Step 4: Build Frontend & Upload to InfinityFree (`htdocs/`)

1. On your computer, create `frontend/.env.production` (copy from `frontend/.env.production.example`) and set your real live Render Backend URL:
   ```env
   VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api
   ```
2. Build the production frontend bundle:
   ```powershell
   cd frontend
   npm run build
   ```
3. Check the generated `frontend/dist/` folder — it will contain:
   ```text
   frontend/dist/
   ├── .htaccess          # Automatically copied from frontend/public/.htaccess
   ├── index.html
   └── assets/
       ├── *.js
       └── *.css
   ```
4. Open **InfinityFree Dashboard → File Manager → `htdocs/`**:
   - Delete the default `index2.html` (if present).
   - Upload **everything INSIDE `frontend/dist/`** directly into `htdocs/` (do **not** upload the `dist` folder wrapper itself — `index.html`, `.htaccess`, and `assets/` must sit directly inside `htdocs/`).
   - Make sure `.htaccess` is inside `htdocs/` so refreshing pages like `/adoptions`, `/lost-found`, or `/admin` never gives a 404.

---

## Step 5: Verify Live Website

1. Open `https://pethaven.wuaze.com` (or `http://pethaven.wuaze.com` if Free SSL isn't enabled yet).
   - *Tip:* Enable **Free SSL Certificate** in InfinityFree Dashboard so your site runs on `https://pethaven.wuaze.com`.
2. Log in with a demo account (if you ran `supabase_seed.sql`):
   - **Admin:** `admin@pawrescuebd.org` / `Admin@123`
   - **Shelter Staff:** `shelter.dhaka@pawrescuebd.org` / `Demo@123`
   - **Volunteer:** `volunteer.rafi@pawrescuebd.org` / `Demo@123`
   - **User:** `adopter.nadia@pawrescuebd.org` / `Demo@123`

### Common Notes & Troubleshooting
- **First load takes ~30–50 seconds:** Render Free Tier services sleep after 15 minutes of inactivity and wake up on the first request.
- **CORS error in browser console:** Ensure `CLIENT_URL` on Render matches the exact protocol & domain in your browser address bar (`https://pethaven.wuaze.com,http://pethaven.wuaze.com`) with no trailing slash.
- **`ENETUNREACH` database error on Render:** Switch `DATABASE_URL` from Supabase's Direct IPv6 URI to the **Session Pooler** URI (`*.pooler.supabase.com`).
