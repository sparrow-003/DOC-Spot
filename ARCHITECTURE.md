# 🏛️ **DocSpot Elite Architecture: The Master Blueprint**

Welcome to the internal engineering documentation for **DocSpot Elite**. This document outlines the structural decisions, data flow strategies, and deployment configurations that make this application a production-grade Medical Ecosystem.

---

## 1. **High-Level Topology**

DocSpot operates on a **MERN Stack** (MongoDB, Express, React, Node.js) architecture, decoupled into two primary domains:

```
[ User Browser ]
       |
       v
[ Client (React + Vite) ] <-- Served via Nginx/Netlify
       |
       +---> [ /api/* REST Requests ] ---> [ Server (Express.js) ]
       |                                          |
       +---> [ Socket.io Events ] ----------------+
                                                  |
                                          [ MongoDB Database ]
```

### **A. The Client (`/client`)**
*   **Framework:** React 18 with Vite.
*   **Styling:** Tailwind CSS (PostCSS pipeline).
*   **Routing:** React Router DOM (v6+).
*   **State:** Local Component State + Context API.
*   **Responsibility:** UI rendering, Input validation, Real-time signaling, Data visualization.

### **B. The Server (`/server`)**
*   **Runtime:** Node.js.
*   **Framework:** Express.js.
*   **Database:** MongoDB (Mongoose ODM).
*   **Real-time:** Socket.io (for signaling video calls and instant chat).
*   **Auth:** JWT (JSON Web Tokens) with Bcrypt hashing.
*   **Responsibility:** Business logic, Data persistence, API security, AI orchestration.

---

## 2. **Data Flow & "The Bridge"**

To ensure a seamless transition from prototype to production, the application uses a **Service Adapter Pattern**.

### **The Bridge (`client/src/services/mockDb.js`)**
*   **Concept:** The frontend components (Dashboards, Chat, Booking) do **not** call `fetch` or `axios` directly. They call `mockDb.getAppointments()`, `mockDb.login()`, etc.
*   **Implementation:** The `mockDb` service has been refactored to act as a **Bridge**. Instead of returning local mock data, it now makes real API calls to the Express backend via `api.js`.
*   **Benefit:** This allows the entire UI to remain unchanged while the data source switches from LocalStorage to MongoDB.

### **The API Service (`client/src/services/api.js`)**
*   **Concept:** A centralized Axios instance.
*   **Auth:** Automatically attaches the `Bearer <token>` header to every request if a user is logged in.
*   **Environment Awareness:**
    *   **Local Dev:** Uses Vite Proxy (`/api` -> `localhost:5000`).
    *   **Docker:** Uses Nginx Proxy (`/api` -> `docspot_api:5000`).
    *   **Production:** Can be configured via `VITE_API_URL` to point to a remote backend.

---

## 3. **Deployment Strategy**

### **A. Docker (Containerized)**
We use `docker-compose` to orchestrate the ecosystem.
1.  **MongoDB Container:** Persists data to a docker volume.
2.  **Server Container:** Builds the Node app, connects to Mongo.
3.  **Client Container:** Multistage build.
    *   *Stage 1:* Node image installs dependencies and runs `npm run build`.
    *   *Stage 2:* Nginx image copies the `dist` folder and serves it on port 80. Nginx is configured to reverse-proxy `/api` requests to the Server container.

### **B. Netlify / Vercel (Static Hosting)**
*   **Build Command:** `npm run build` (inside `/client`).
*   **Publish Directory:** `dist`.
*   **SPA Routing:** The `_redirects` file ensures that refreshing a page (e.g., `/dashboard`) doesn't 404, but redirects to `index.html` so React Router can handle it.

---

## 4. **Key Features & Modules**

### **Authentication**
*   **Flow:** User enters credentials -> Server verifies hash -> Issues JWT -> Client stores JWT in LocalStorage.
*   **Security:** Passwords are never stored in plain text. Routes are protected via `verifyToken` middleware.

### **Medical Records**
*   **Schema:** Flexible schema allows storing `chronicConditions`, `allergies`, and `medicalStatus` directly on the User document.
*   **Role-Based Access:** Doctors can *write* to patient records; Patients can only *read*.

### **Real-Time Communications**
*   **Chat:** Messages are stored in MongoDB.
*   **Video:** WebRTC signaling is handled via Socket.io events (`join-room`, `offer`, `answer`, `ice-candidate`). The actual media stream is P2P (Peer-to-Peer).

---

## 5. **Troubleshooting White Screens**

If you see a white screen on deployment:
1.  **Check `_redirects`:** Ensure `/* /index.html 200` exists in the `public` folder.
2.  **Check Console:** Look for "Failed to load resource" (404s on .js files). This usually means `base: '/'` is missing in `vite.config.js`.
3.  **Check API:** If the app loads but data is missing, check the Network tab. If `/api/users` fails, ensure the Backend URL is correctly proxied or configured.
