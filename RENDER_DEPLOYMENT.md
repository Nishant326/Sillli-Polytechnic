# Render Backend Deployment Guide

This guide covers deploying the Express + MySQL backend (`backend/`) to **Render** manually.

## 1. Repository Setup
1. Push your repository to GitHub.
2. Make sure `.env` files are **not** committed (`.gitignore` already excludes them).

## 2. Create Web Service on Render
1. Log in to Render and click **New + → Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:

| Setting | Value |
|---|---|
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Health Check Path** | `/health` |

## 3. Environment Variables
Add these variables in **Render → Environment** (copy keys from `backend/.env.example`):

- `NODE_ENV` = `production`
- `PORT` = *(Render sets this automatically; you may leave blank)*
- `DB_HOST` = *(your Railway MySQL host)*
- `DB_PORT` = *(your Railway MySQL port)*
- `DB_USER` = *(your Railway MySQL username)*
- `DB_PASSWORD` = *(your Railway MySQL password)*
- `DB_NAME` = *(your Railway MySQL database name)*
- `DB_SSL` = `false` *(set `true` only if your MySQL host requires TLS)*
- `CLIENT_URL` = *(comma-separated Vercel URLs for `frontend` and `dashboard`, e.g. both origins with NO trailing slash)*
- `SESSION_SECRET` = *(a long random secret string)*
- `CLOUDINARY_CLOUD_NAME` = *(your Cloudinary cloud name)*
- `CLOUDINARY_API_KEY` = *(your Cloudinary API key)*
- `CLOUDINARY_API_SECRET` = *(your Cloudinary API secret)*
- `YOLO_SERVICE_URL` = *(leave blank until a Python/YOLOv8 service is deployed)*

## 4. Verify Deployment
After the deploy finishes:
1. Visit `GET <your-render-url>/` → should return `Backend running successfully`.
2. Visit `GET <your-render-url>/health` → should return HTTP `200` with `"status": "ok"` and `"database": "connected"`.
3. Check Render logs to confirm:
   - `MySQL pool connected successfully`
   - `Extended platform tables verified`
   - `Server started on 0.0.0.0:<PORT> (production)`

## 5. Session & Cookie Notes
- `backend/index.js` sets `app.set("trust proxy", 1)` when `NODE_ENV=production`.
- Production cookies use `httpOnly: true`, `secure: true`, and `sameSite: "none"` for cross-origin Vercel → Render authentication.
- Both frontend and backend **must** be served over HTTPS in production for session cookies to be stored by browsers.
- `CLIENT_URL` must match the exact origin(s) of your Vercel apps (protocol + domain, no trailing slash).
