# 🚀 Deployment Guide for RecoverX

This project contains two parts:
1.  **Client (Frontend):** React + Vite
2.  **Server (Backend):** Node.js + Express + SQLite

To deploy this successfully for the Hackathon, follow these two steps.

---

## 1. Deploy Frontend to Netlify (Easy)

We have already added a `netlify.toml` file to make this "Drag & Drop" ready.

1.  Run `npm run build:client` in your terminal locally (optional, checks for errors).
2.  Log in to [Netlify](https://app.netlify.com).
3.  Click **"Add new site"** -> **"Deploy manually"**.
4.  Drag and drop the **`client/dist`** folder (created after build).
    *   *OR* Connect your Git repository. Netlify will automatically detect the settings from `netlify.toml`.

**IMPORTANT:**
The Frontend needs to know where the Backend is.
1.  Go to Netlify Site Settings > **Build & deploy** > **Environment** > **Environment variables**.
2.  Add a variable:
    *   Key: `VITE_API_BASE_URL` (this exact name is required for Vite builds)
    *   Value: `https://your-backend-url.onrender.com` (do not include a trailing `/api`)
    *   After adding this, **trigger a redeploy** (Netlify bakes env vars into the build).

**Server CORS:**
- On your backend host (Render/Heroku/etc) set `CORS_ORIGIN` to your Netlify site URL (e.g. `https://recoverx-iitm.netlify.app`) or `*` during testing so the API accepts requests from your site.

---

## 2. Deploy Backend (Required for Login works)

Netlify **cannot** host the standard Node.js + SQLite backend because it doesn't support persistent databases files. Use **Render** (Free tier) instead.

1.  Push your code to GitHub.
2.  Log in to [Render.com](https://render.com).
3.  Click **"New"** -> **"Web Service"**.
4.  Connect your GitHub repo.
5.  Settings:
    *   **Root Directory:** `server`
    *   **Build Command:** `npm install && npx prisma generate`
    *   **Start Command:** `npm start`
6.  **Environment Variables (in Render):**
    *   `DATABASE_URL`: `file:./dev.db`
    *   `JWT_SECRET`: `some_super_secret_key`
    *   `FRONTEND_URL`: `https://your-netlify-site-name.netlify.app`

---

## ⚡ Hackathon Shortcut (If you can't deploy Backend)

If you only want to show the UI and can't deploy the backend in time:
1.  Run the Backend **locally** on your laptop (`npm run dev:server`).
2.  Use a tunneling service like `ngrok` to expose it:
    ```bash
    ngrok http 5000
    ```
3.  Copy the `https://....ngrok-free.app` URL.
4.  Put that URL into your Netlify Environment Variable (`VITE_API_URL`).
5.  Now your public Netlify site talks to your local laptop! 🚀
