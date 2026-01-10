# 🚀 Deployment Guide for RecoverX

This project contains three parts:
1.  **Client (Frontend):** React + Vite -> Deployed on **Netlify**
2.  **Server (Backend):** Node.js + Express + SQLite -> Deployed on **Render** (Node Environment)
3.  **ML Service:** Python + Flask -> Deployed on **Render** (Python Environment)

To deploy this successfully for the Hackathon, follow these steps in order.

---

## 1. Deploy ML Service (Python) on Render

The ML Service powers the AI recovery analysis.

1.  Push your code to GitHub.
2.  Log in to [Render.com](https://render.com).
3.  Click **"New"** -> **"Web Service"**.
4.  Connect your GitHub repo.
5.  Settings:
    *   **Name:** `recoverx-ml` (or similar)
    *   **Runtime:** `Python 3`
    *   **Root Directory:** `server/ml_service`
    *   **Build Command:** `pip install -r requirements.txt`
    *   **Start Command:** `python app.py`
6.  Click **"Create Web Service"**.
7.  Wait for it to deploy. Copy the **Service URL** (e.g., `https://recoverx-ml.onrender.com`). You will need this for the Frontend.

---

## 2. Deploy Backend (Node.js) on Render

The Backend handles Login, Auth, and Data.

1.  Go to Render Dashboard.
2.  Click **"New"** -> **"Web Service"**.
3.  Connect your GitHub repo (same repo).
4.  Settings:
    *   **Name:** `recoverx-backend`
    *   **Runtime:** `Node`
    *   **Root Directory:** `server`
    *   **Build Command:** `npm install && npx prisma generate`
    *   **Start Command:** `npm start`
5.  **Environment Variables (in Render):**
    *   `DATABASE_URL`: `file:./dev.db` (Note: SQLite empties on redeploy. For persistent data, use Render Disks or Postgres, but for hackathon demos, this is fine).
    *   `JWT_SECRET`: `some_super_secret_key`
    *   `FRONTEND_URL`: `*` (Allow all for easier setup) or your Netlify URL.
6.  Click **"Create Web Service"**.
7.  Copy the **Service URL** (e.g., `https://recoverx-backend.onrender.com`).

---

## 3. Deploy Frontend (Netlify)

The Visual Interface.

1.  Log in to [Netlify](https://app.netlify.com).
2.  Click **"Add new site"** -> **"Import from Git"**.
3.  Connect your Repo.
4.  Settings:
    *   **Base directory:** `client`
    *   **Build command:** `npm run build`
    *   **Publish directory:** `dist`
5.  **Environment Variables:**
    *   Key: `VITE_API_BASE_URL`
    *   Value: `https://recoverx-backend.onrender.com` (Your Node Backend URL)
    *   Key: `VITE_ML_API_URL`
    *   Value: `https://recoverx-ml.onrender.com` (Your ML Service URL)
6.  Click **"Deploy"**.

---

## ⚡ Troubleshooting

*   **Models Not Found in ML Service?**
    The ML service needs the `.pkl` and `.keras` files. Ensure they are committed to your Git repo in `server/ml_service/models/`. (Check your `.gitignore` if they aren't showing up).
*   **CORS Errors?**
    Check the browser console. Ensure your Backend and ML Service have CORS enabled (The code already has `cors` enabled).
*   **Data Disappears?**
    Since we are using SQLite on Render (without a persistent disk), the database resets every time you redeploy the backend.
