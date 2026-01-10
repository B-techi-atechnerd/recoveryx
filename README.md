# RecoverX-FedEx - Enterprise Debt Recovery Platform

![RecoverX Banner](assets/banner-fedex.jpeg)

**RecoverX** is a next-generation "Federated Enterprise Recovery Platform" designed to optimize debt collection through AI-driven insights, real-time field tracking, and hierarchical management. Built for the FedEx SMART Hackathon 2024.

---

## 🌟 Mission
To revolutionize debt recovery by empowering agents with AI strategies, providing managers with real-time oversight, and giving administrators data-driven governance tools—all while prioritizing customer experience and compliance.

## 🏗️ Architecture
The system follows a microservices-inspired architecture with a dedicated ML Engine.

![Architecture Diagram](assets/architecture.jpeg)

### Tech Stack
*   **Frontend**: React (Vite), TailwindCSS, Lucide Icons.
*   **Backend**: Node.js, Express, Prisma (ORM), SQLite (Dev) / PostgreSQL (Prod).
*   **ML Engine**: Python, Flask, Scikit-Learn, TensorFlow/Keras, XGBoost.
*   **AI Integration**: Google Gemini API (for generative scripts).
*   **Real-time**: Socket.io.

### 📊 Model Performance & Evaluation
<p align="center">
  <img src="assets/ML_1.jpeg" width="45%" />
  <img src="assets/ML_2.jpeg" width="45%" />
</p>


---

## 🚀 Key Features

### 1. Admin Command Hub
*   **Governance**: Manage DCA Agencies and full system oversight.
*   **Audit Trails**: Immutable logs of all actions.
*   **Performance**: High-level metrics on recovery rates and efficiency.

![Admin Dashboard](assets/Admin-dashboard.jpeg)

### 2. Manager Oversight Portal
*   **Team Management**: Track field agent performance and active cases.
*   **Escalations**: Handle complex cases flagged by agents or AI.
*   **Analytics**: Regional recovery trends.

![Manager Dashboard](assets/manager-dashboard.jpeg)

### 3. Field Agent "DCA" App
*   **On-the-Go**: Mobile-responsive dashboard for field agents.
*   **Smart Routes**: Optimized visit planning.
*   **Proof of Visit**: Geo-tagged image uploads for verification.
*   **AI Scripts**: Generates negotiation scripts instantly using Gemini AI.

![Agent Dashboard](assets/Agent-Dashboard.jpeg)

### 4. AI & ML Recovery Engine
*   **Prediction**: Predicts "Recovery Probability" using an ensemble of models (Logistic Regression, Random Forest, XGBoost, Neural Networks).
*   **Prioritization**: Auto-assigns "Critical" or "Low" priority based on risk scores.
*   **Strategy**: Suggests specific settlement waivers or strict enforcement.

---

## 💻 Local Installation Guide

### Prerequisites
*   Node.js (v18+)
*   Python (v3.9+)
*   Git

### Step 1: Clone & Install Dependencies
```bash
git clone https://github.com/your-repo/recoveryx-fedex.git
cd recoveryx-fedex

# Install Root, Server, and Client dependencies
npm run install:all
```

### Step 2: Set Up Environment Variables
Create `.env` files in `server` and `client` directories.

**server/.env**:
```env
PORT=3000
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secret_key"
```

**client/.env**:
```env
VITE_API_BASE_URL="http://localhost:3000"
VITE_ML_API_URL="http://localhost:5001"
VITE_GEMINI_API_KEY="your_google_gemini_key"
```

### Step 3: Setup ML Service
```bash
cd server/ml_service
pip install -r requirements.txt
# Ensure your model files (.pkl, .keras) are in server/ml_service/models/
```

### Step 4: Run Locally
From the root directory:
```bash
# Runs Backend, Frontend, and (optionally) ML Service concurrently if configured
npm run dev
```
*   **Frontend**: `http://localhost:5173`
*   **Backend**: `http://localhost:3000`
*   **ML Service**: `http://localhost:5001` (Run `python server/ml_service/app.py` separately if needed).

![Login Screen](assets/individual-Login.png)

---

## 🧠 ML Model Operations

The **RecoverX ML Engine** is a specialized microservice.

### How it Works
1.  **Input**: Case data (Amount, Age, Industry, History).
2.  **Processing**: The Flask app loads pre-trained models from `server/ml_service/models/`.
3.  **Ensemble Prediction**: It aggregates scores from LR, RF, XGB, and NN.
4.  **Output**: Returns a `Recovery Score` (0-100%) and a `Strategic Recommendation`.

### Managing Models
To update the brain of RecoverX:
1.  Train your models offline.
2.  Save them as `.pkl` (sklearn/joblib) or `.keras` (TensorFlow).
3.  Place them in `server/ml_service/models/`.
4.  Restart the ML Service.




---

## ☁️ Deployment Guide

### 1. Deploy ML Service (Render)
*   **Service**: Web Service
*   **Runtime**: Python 3
*   **Root Folder**: `server/ml_service`
*   **Command**: `pip install -r requirements.txt && python app.py`
*   Takes about 2-3 mins.

### 2. Deploy Backend (Render)
*   **Service**: Web Service
*   **Runtime**: Node
*   **Root Folder**: `server`
*   **Build**: `npm install && npx prisma generate`
*   **Start**: `npm start`
*   Add Environment Variables from your `.env`.

### 3. Deploy Frontend (Netlify)
*   **Import**: From Git
*   **Build Command**: `npm run build`
*   **Publish Dir**: `dist`
*   **Env Vars**:
    *   `VITE_API_BASE_URL`: URL of your Render Backend.
    *   `VITE_ML_API_URL`: URL of your Render ML Service.

![Landing Page](assets/landing-page.jpeg)

---

## 🏆 Hackathon Notes
*   **Demo Login**:
    *   **Admin**: `admin` / `password123`
    *   **Manager**: `manager_steve` / `password123`
    *   **Agent**: `agent_riyan` / `password123`

---
*Built with ❤️ by Team RecoverX for FedEx SMART Hackathon 2026*
