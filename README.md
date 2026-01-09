
# RecoverX 🚀 | FedEx Hackathon 2026

> ****Intelligent Debt Collection Agency (DCA) Management Platform****

  

![RecoverX Platform](https://via.placeholder.com/1200x600.png?text=RecoverX+Platform+Dashboard)

  

## 🏆 The Problem

FedEx manages diverse debt portfolios requiring collaboration with external Debt Collection Agencies (DCAs). The current process often suffers from:

- ****Fragmentation:**** Excel sheets, emails, and phone calls scattered across teams.

- ****Lack of Visibility:**** No real-time tracking of field agent locations or case statuses.

- ****SLA Breaches:**** Critical cases fall through the cracks due to manual prioritization.

- ****Inefficient Field Work:**** Agents lack context, negotiation scripts, and digital proofing tools.

  

## 💡 The Solution: RecoverX

****RecoverX**** is a unified, enterprise-grade platform that bridges the gap between FedEx Admin teams and external Field Agents. It replaces manual chaos with structured, AI-enhanced workflows.

  

### ✨ Key Features (The "Wow" Functionality)

1.  ****Centralized Case Registry:**** One source of truth for all debt cases with real-time status tracking.

2.  ****SLA Command Center:**** Visual alerts for "Critical" and "Escalated" cases (Red Dot Alerts).

3.  ****AI-Powered Admin Intelligence:****

* *_Operational Reports:_* Auto-generates summary insights from raw case data.

* *_Risk Analysis:_* Predicts recovery probability and suggests actions.

4.  ****Field Agent (DCA) Mobile Dashboard:****

* *_Digital Proof of Visit:_* Agents upload geo-tagged photos/docs directly from the field.

* ****AI Negotiation Assistant:**** Generates tailored scripts on-the-fly based on debt amount and priority.

5.  ****Immutable Governance:**** Full audit logs for every meaningful action (Assign, Update, Delete) with CSV Export for compliance.

  

---

  

## 🏗️ Technology Stack & Architecture

RecoverX is built on a robust, scalable architecture designed for enterprise-grade security and real-time performance.

![System Architecture](assets/architecture.png)

### Phase 1: Security, Access Control & Governance
*   **Authentication:** JWT (JSON Web Tokens) with secure cookie storage.
*   **Access Control:** Custom Role-Based Access Control (RBAC) Middleware.
*   **Security:** `helmet` for HTTP header security, `bcryptjs` for encryption.
*   **Governance:** Immutable logs for all critical actions.

### Phase 2: Backend Core & Data Orchestration
*   **Runtime:** Node.js + Express.js (Event-driven architecture).
*   **Database:** SQLite (Dev) / PostgreSQL (Prod ready) with **Prisma ORM**.
*   **Optimization:** Linear Optimization algorithms for Task Allocation.

### Phase 3: Field Agent Mobile Operations (Frontend)
*   **Framework:** React (Vite) for high-performance SPA.
*   **Styling:** Tailwind CSS (Utility-first, responsive design).
*   **Real-Time:** Socket.io-client for instant task updates.
*   **Icons:** Lucide-React for modern UI elements.

### Phase 4: AI & Data Science Intelligence
*   **Generative AI:** Google Gemini API (Script generation, summaries, risk analysis).
*   **Visualization:** Recharts for dynamic analytics dashboards.
*   **Analytics:** Logistic regression models for payment probability.

### Phase 5: Compliance & Audit
*   **Cryptography:** SHA-256 Hashing for immutable, tamper-proof logs (`crypto` module).
*   **Audit Trails:** Blockchain-style hash linking (`H_i = hash(H_{i-1} || D_i)`).
*   **Traceability:** End-to-end tracking of case lifecycles.

---

## 🔄 Methodology & Workflow

The system operates on a **5-Phase Methodology** ensuring seamless coordination between Admin and Field Agents:

1.  **System Initialization:** Admin sets up the platform, configuring RBAC and Governance protocols.
2.  **DCA Execution:** Smart algorithms allocate cases to agents based on location and workload.
3.  **Field Operations:** Agents receive tasks on mobile, view optimized routes, and negotiate using AI scripts.
4.  **AI Intelligence:** The system continuously learns from case outcomes to improve future predictions.
5.  **Governance:** Every interaction is recorded, ensuring full auditability and compliance.

  

---

  

## 🚀 Why RecoverX Wins? (Uniqueness)

* ****Beyond Dashboards:**** We don't just show data; we ****act**** on it.

* ****Field-First AI:**** We bring Generative AI to the *_field agent's pocket_*, not just the Admin's desk.

* ****Zero-Training UI:**** Designed to be intuitive enough for any agent to pick up in 5 minutes.

* ****Enterprise Compliance:**** Built-in audit trails and exportability ensure it meets corporate governance standards from Day 1.

  

---

  

## 🖥️ Setup & Installation

****(Judge Instructions)****

  

1.  ****Clone the Repo****

```bash

git clone https://github.com/yourusername/recoveryx-fedex.git

cd recoveryx-fedex

```

  

2.  ****Setup Backend****

```bash

cd server

npm install

npx prisma migrate dev --name init

npx prisma db seed # Seeds demo data

npm start

```

  

3.  ****Setup Frontend**** (New Terminal)

```bash

cd client

npm install

npm run dev

```  

---

*_Built with ❤️ for the FedEx Hackathon 2026_*
