# Production Deployment Guide — Silli Polytechnic

This document clearly separates **code changes already completed** from the **manual tasks you must perform**.

---

## Automated Code Changes Already Prepared
- Centralized API & media resolution in `frontend/src/config/api.js` and `dashboard/src/config/api.js` (`API_URL`, `SOCKET_URL`, `resolveMediaUrl`).
- Removed hardcoded `localhost:3000` URLs from frontend and dashboard code.
- Created blank `.env.example` files in `frontend/`, `dashboard/`, and `backend/`.
- Hardened `backend/index.js` for Render (`0.0.0.0`, `process.env.PORT`, `trust proxy`, `CLIENT_URL` CORS, secure cookies, `GET /health`).
- Removed plaintext password/hash debug logging from `backend/config/passport.js`.
- Updated `backend/DbConfig/db.js` to use Railway-friendly `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL` env vars (with legacy fallbacks).
- Added `start` and `migrate:cloudinary` scripts to `backend/package.json`.
- Implemented `backend/cloudConfig.js`, `backend/upload/storageHelper.js`, and safe idempotent `backend/scripts/migrateToCloudinary.js`.
- Updated all 8 backend upload routes to automatically use Cloudinary when configured and preserve local fallback otherwise.
- Added `dashboard/vercel.json` (matching existing `frontend/vercel.json`) and root `.gitignore`.

---

## Manual Deployment Checklist (Your Steps)

### 1. Create Railway MySQL Database
1. Sign up / log in to Railway.
2. Create a new project → **Add Service → Database → MySQL**.
3. Copy the connection variables (`MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE` or the public TCP proxy host/port).

### 2. Export Local MySQL Database
Run locally (replace placeholders with your local database details):
```bash
mysqldump -u YOUR_LOCAL_USER -p YOUR_LOCAL_DB > silli_polytechnic_backup.sql
```

### 3. Import Database into Railway
Using Railway's public MySQL host and port:
```bash
mysql -h RAILWAY_HOST -P RAILWAY_PORT -u RAILWAY_USER -p RAILWAY_DATABASE < silli_polytechnic_backup.sql
```
*(The backend also runs `backend/DbConfig/initTables.js` safely on startup to create `events`, `gallery_albums`, `gallery_photos`, `alumni`, and add optional `toppers.academic_year` without modifying existing data.)*

### 4. Verify Railway Database Connection
Locally test with `backend/.env` pointed at Railway:
```bash
node -e "require('./backend/DbConfig/db').query('SHOW TABLES').then(([r])=>{console.log(r);process.exit(0);}).catch(e=>{console.error(e);process.exit(1);})"
```

### 5. Configure Cloudinary
1. Create a Cloudinary account.
2. From the Cloudinary Dashboard, copy:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
3. Add these values to your local `backend/.env` for migration, and later to Render environment variables.

### 6. Migrate Existing Local Images & PDFs to Cloudinary
**Do not run until both Railway DB and Cloudinary env vars are set in `backend/.env`.**

First, preview with a safe dry run:
```bash
cd backend
node scripts/migrateToCloudinary.js --dry-run
```
If the preview looks right, run the actual migration:
```bash
npm run migrate:cloudinary
```
What this script does:
- Uploads existing files from `backend/uploads/` into organized folders under `silli-polytechnic/`.
- Uses `resource_type: "raw"` for PDFs and `image` for images.
- Adds optional `*_public_id` columns safely if missing.
- Saves `secure_url` and `public_id` in MySQL while preserving IDs and relationships.
- Skips rows already pointing to `res.cloudinary.com` (safe to rerun).
- Never deletes local files.
- Generates `backend/scripts/migration-report.json`.

### 7. Push Code to GitHub
Verify `git status` does **not** show any `.env` file or `migration-report.json`, then commit and push.

### 8. Deploy Backend to Render
Follow [`RENDER_DEPLOYMENT.md`](./RENDER_DEPLOYMENT.md).

### 9. Add Render Environment Variables
Add every key from `backend/.env.example` into the Render dashboard.

### 10. Deploy Frontends to Vercel
Follow [`VERCEL_DEPLOYMENT.md`](./VERCEL_DEPLOYMENT.md) to deploy `frontend/` and `dashboard/`.

### 11. Add Vercel Environment Variables
Set `VITE_API_URL` (and `VITE_SOCKET_URL` when ready) on **both** Vercel projects, then redeploy so Vite bakes them into the production bundle.

### 12. Update Render `CLIENT_URL`
Set `CLIENT_URL` on Render to the comma-separated Vercel origins (no trailing slashes) and trigger a redeploy.

### 13. End-to-End Verification Checklist
- [ ] `GET <render-url>/health` returns `status: "ok"` and `database: "connected"`.
- [ ] Student Login & Account Activation work over HTTPS with persistent session cookie.
- [ ] Notices, Syllabus, Notes, and PYQ PDFs view & download correctly.
- [ ] Events listing, details, and creation work with poster/banner upload.
- [ ] Gallery albums, photos, batch upload, and lightbox work.
- [ ] Semester-wise Toppers display accurately and enforce unique rank validation.
- [ ] Alumni directory, search/filters, public submission, and admin approve/reject work.

### 14. Remaining Items Requiring Manual Implementation (Not Present in Repo Yet)
- **Python Flask + YOLOv8 monitoring service & ESP32-CAM code**: Not present in this repository. Once deployed separately, set `YOLO_SERVICE_URL` on Render.
- **Socket.IO server/client integration**: `socket.io` is not currently installed or mounted in `backend/index.js`. The Monitoring Console accurately reports `OFFLINE` / `DISCONNECTED` until added.
- **Admin authentication**: The `dashboard/` app and admin write endpoints (`POST`/`PUT`/`DELETE`) currently do not enforce admin login/role middleware in the existing project. Add admin authentication and role checks before exposing the admin console publicly.
- **`/api/students/count` endpoint**: Not yet implemented in `backend/`; the overview card shows `—` gracefully until added.
- **Legacy orphan files**: Two extensionless files exist at `backend/uploads/` root (`7d9241981ae3fd9ce5872ccf368ea5f7`, `f7c372bb0ff88be34b84411105f36d69`). They were preserved untouched.
