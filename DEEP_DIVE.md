# 🧠 DocSpot Elite: Engineering Deep Dive

> **"A holographic guide to the neural network of DocSpot."**

This document serves as the architectural blueprint for developers. It explains the data highways, the logic gates, and the structural decisions that power this medical ecosystem.

---

## 🗺️ 1. The System Topology (Architecture Map)

DocSpot operates on a **MERN Stack** (MongoDB, Express, React, Node.js) with a **Service Adapter Pattern** to decouple the UI from the Data Layer.

```mermaid
graph TD
    User((👤 User))
    
    subgraph "Client Layer (React + Vite)"
        UI[🎨 UI Components]
        Pages[📄 Pages]
        Adapter[🔌 mockDb.js (The Bridge)]
        API_Service[📡 api.js (Axios)]
    end
    
    subgraph "Server Layer (Express)"
        Router[🚦 Routes]
        Controller[⚙️ Controllers]
        Models[🧬 Mongoose Schemas]
    end
    
    subgraph "Data Layer"
        DB[(🍃 MongoDB)]
    end

    User --> |Interacts| UI
    UI --> |State/Props| Pages
    Pages --> |Calls Data| Adapter
    Adapter --> |Requests| API_Service
    API_Service --> |HTTP/JSON| Router
    Router --> |Logic| Controller
    Controller --> |Query| Models
    Models --> |Read/Write| DB
```

---

## 📂 2. File Structure & Purpose (The "Why")

### **Frontend (`/client`)**
| File | Purpose |
| :--- | :--- |
| **`src/services/mockDb.js`** | **THE BRIDGE.** This is the most critical file. It translates the UI's simple data requests (e.g., `getDoctors`) into complex API calls. It isolates the UI from backend changes. |
| **`src/services/api.js`** | **The Transporter.** Configures Axios, handles Auth Headers (`Bearer Token`), and defines raw HTTP endpoints. |
| **`src/pages/Auth.jsx`** | **The Gatekeeper.** Handles Login/Signup. Now includes Phone Number capture for the new Schema. |
| **`src/pages/DashboardPatient.jsx`** | **Patient Hub.** Now features the **"Apply as Doctor"** workflow. |
| **`src/pages/DashboardAdmin.jsx`** | **Command Center.** Manages the Approval State Machine for new doctors. |
| **`src/components/admin/AdminDoctors.jsx`** | **Governance UI.** Visualizes "Pending" vs "Active" doctors with approval actions. |

### **Backend (`/server`)**
| File | Purpose |
| :--- | :--- |
| **`models/User.js`** | **Identity Entity.** Stores Login, Password, and basic Profile (Age, Blood Group). |
| **`models/Doctor.js`** | **Professional Entity.** Stores Specialization, Fees, and Schedule. Links to `User` via Foreign Key (`userId`). |
| **`models/Appointment.js`** | **Transaction Entity.** Links a `User` (Patient) and a `Doctor`. Stores Status and Documents. |
| **`routes/userRoutes.js`** | **User Logic.** Handles `apply-doctor` (creating the Doctor entity) and Admin status toggles. |
| **`routes/appointmentRoutes.js`** | **Scheduling Logic.** Includes the logic to calculate `availableSlots` dynamically. |

---

## 🚦 3. Critical Workflows

### **A. The "Apply as Doctor" Flow**
1.  **Trigger:** Patient clicks "Join Medical Team" on Dashboard.
2.  **Client:** `mockDb.applyAsDoctor()` sends payload to `POST /api/users/apply-doctor`.
3.  **Server:**
    *   Finds the User.
    *   Creates a new document in the `doctors` collection with `status_doc: 'pending'`.
    *   Updates `User` document: `isDoctor = true`.
4.  **Result:** User sees "Application Pending". They cannot access Doctor Dashboard yet.

### **B. The Admin Approval Flow**
1.  **View:** Admin opens "Doctors" tab. API fetches all doctors.
2.  **Action:** Admin clicks "Approve" on a pending doctor.
3.  **Server:**
    *   Updates `Doctor` document: `status_doc = 'active'`.
    *   Updates `User` document: `role = 'doctor'`, `accountStatus = 'active'`.
4.  **Result:** The user can now log in as a Doctor.

---

## 🧬 4. Entity Relationship Diagram (Implementation)

The code strictly follows this normalized structure:

*   **Users Collection:** `_id`, `name`, `email`, `password`, `phone`, `role`.
*   **Doctors Collection:** `_id`, `userId` (FK), `specialization`, `fees`, `hospital`.
*   **Appointments Collection:** `_id`, `patientId` (FK User), `doctorId` (FK Doctor), `date`, `status`.

This separation allows a single User to theoretically be both a Patient and a Doctor without duplicating account credentials.

---

*DocSpot Engineering Docs v2.0*