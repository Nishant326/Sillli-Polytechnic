# Vercel Frontend Deployment Guide

This repository contains **two** Vite React frontends:
- `frontend/` — Public Website & Student Portal
- `dashboard/` — Admin Console

Deploy each directory as its own Vercel project connected to the same GitHub repository.

## 1. Deploy Student Portal (`frontend/`)
1. In Vercel, click **Add New → Project** and import your GitHub repository.
2. Configure:

| Setting | Value |
|---|---|
| **Framework Preset** | `Vite` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

3. Add **Environment Variables**:
   - `VITE_API_URL` = *(your Render backend base URL, no trailing slash)*
   - `VITE_SOCKET_URL` = *(optional; same as Render URL when Socket.IO is added)*
   - *(Keep existing Firebase `VITE_*` variables if you use Firebase in `frontend/src/firebase.js`.)*
4. Deploy. `frontend/vercel.json` already handles SPA refreshes for all React Router paths.

## 2. Deploy Admin Console (`dashboard/`)
1. In Vercel, click **Add New → Project** and import the same repository again.
2. Configure:

| Setting | Value |
|---|---|
| **Framework Preset** | `Vite` |
| **Root Directory** | `dashboard` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

3. Add **Environment Variables**:
   - `VITE_API_URL` = *(your Render backend base URL, no trailing slash)*
   - `VITE_SOCKET_URL` = *(optional)*
4. Deploy. `dashboard/vercel.json` handles SPA refreshes for all admin routes.

## 3. Connect Back to Render CORS
After both Vercel deployments finish, copy both live Vercel origins (no trailing slashes) and set `CLIENT_URL` on Render as a comma-separated list, then redeploy Render.

## 4. Verification Checklist
- Open `/login` and refresh the page (should not 404).
- Confirm DevTools Network requests go to your Render URL (no `localhost` calls).
- Log in with a real activated student account and verify session persists across page reloads.
- Open Notices, Study Materials, Syllabus, Events, Gallery, Toppers, and Alumni.
- Open PDFs and images to verify they load correctly from Cloudinary (or backend `/uploads`).
