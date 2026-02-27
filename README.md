<div align="center">

![DocSpot Banner](https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=12&height=250&section=header&text=DOCSPOT%20ELITE&fontSize=90&animation=fadeIn&fontAlignY=35&desc=Next-Generation%20Healthcare%20Ecosystem&descAlignY=55&descAlign=50&fontColor=fff)

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=28&duration=3000&pause=1000&color=10B981&center=true&vCenter=true&multiline=true&repeat=true&width=800&height=100&lines=Healthcare.+Reimagined.+Remastered.;AI-Powered+%7C+Real-Time+%7C+Secure" alt="Typing SVG" />
</p>

[![Server](https://img.shields.io/badge/Server-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Client](https://img.shields.io/badge/Client-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![WebSocket](https://img.shields.io/badge/WebSocket-Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

[![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge)](CONTRIBUTING.md)
[![Made with Love](https://img.shields.io/badge/Made%20with-❤️-red?style=for-the-badge)](https://github.com)

[📚 Code Explanation](./CODE_EXPLANATION.md) • [🏗️ Architecture](./ARCHITECTURE.md) • [🔬 Deep Dive](./DEEP_DIVE.md)

</div>

---

## 🌟 **What is DOCSPOT?**

**DOCSPOT Elite** is a revolutionary full-stack healthcare management platform that bridges the gap between patients, doctors, and administrators. Built with cutting-edge technologies, it provides a seamless, AI-powered experience for modern healthcare delivery.

### ✨ **Why DOCSPOT?**

- 🤖 **AI-Powered**: Integrated Google Gemini AI for intelligent symptom analysis and booking assistance
- ⚡ **Real-Time**: WebSocket-based instant messaging and notifications
- 🔐 **Secure**: Role-based access control with JWT authentication
- 📱 **Responsive**: Beautiful UI that works on all devices
- 🎨 **Modern**: Built with React, Tailwind CSS, and Framer Motion
- 🚀 **Fast**: Powered by Vite for lightning-fast development

---

## 🎯 **Key Features**

<table>
<tr>
<td width="33%" valign="top">

### 👨‍⚕️ **For Patients**

- 📅 Book appointments with ease
- 🔍 Search doctors by specialty
- 💬 Real-time chat with doctors
- 📊 View health statistics
- 🤖 AI-powered booking assistant
- 📝 Medical history tracking
- 💊 Prescription management

</td>
<td width="33%" valign="top">

### 🩺 **For Doctors**

- 👥 Manage patient queues
- 📋 View patient records
- 💊 Write digital prescriptions
- 📞 Video/audio consultations
- 📈 Track appointments & revenue
- ⏰ Flexible scheduling
- 🔔 Real-time notifications

</td>
<td width="33%" valign="top">

### 👔 **For Administrators**

- 📊 System analytics dashboard
- 👥 User management
- 🏥 Doctor verification
- 📝 System logs & monitoring
- 📞 Call recordings review
- 🎯 Patient status tracking
- 🔧 Platform configuration

</td>
</tr>
</table>

---

## 🚀 **Quick Start**

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** or **yarn**
- **MongoDB** (for production)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/sparrow-003/DOCSPOT-main.git
cd DOCSPOT-main

# 2. Install all dependencies (client + server)
npm install

# 3. Configure environment variables
# Create a .env file in the root directory
echo "API_KEY=your_google_gemini_api_key" > .env

# 4. Start the application
npm start
```

**That's it!** 🎉

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

---

## 📦 **Project Structure**

```
DOCSPOT-main/
│
├── 📁 client/                 # React Frontend Application
│   ├── 📁 src/
│   │   ├── 📁 components/    # Reusable UI Components
│   │   ├── 📁 pages/         # Page Components
│   │   ├── 📁 services/      # API & Business Logic
│   │   ├── App.jsx           # Main App Component
│   │   └── main.jsx          # Entry Point
│   ├── 📁 public/            # Static Assets
│   └── package.json          # Client Dependencies
│
├── 📁 server/                 # Node.js Backend
│   ├── 📁 models/            # Database Models
│   ├── 📁 routes/            # API Routes
│   └── server.js             # Server Entry Point
│
├── 📄 CODE_EXPLANATION.md    # Detailed Code Guide
├── 📄 ARCHITECTURE.md        # System Architecture
├── 📄 DEEP_DIVE.md          # Technical Deep Dive
└── 📄 package.json          # Root Configuration
```

---

## 🛠️ **Technology Stack**

<div align="center">

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| ⚛️ React | 18.3.1 | UI Library |
| ⚡ Vite | 6.0.5 | Build Tool |
| 🎨 Tailwind CSS | 3.4.17 | Styling |
| 🎭 Framer Motion | 11.15.0 | Animations |
| 🧭 React Router | 6.28.1 | Routing |
| 🔌 Socket.io Client | 4.8.1 | WebSocket |
| 📊 Recharts | 2.15.0 | Charts |
| 🤖 Google Gemini AI | 0.21.0 | AI Features |

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| 🟢 Node.js | Latest | Runtime |
| 🚂 Express | 4.19.2 | Web Framework |
| 🍃 MongoDB | Latest | Database |
| 🔐 JWT | 9.0.2 | Authentication |
| 🔒 bcryptjs | 2.4.3 | Password Hashing |
| 🔌 Socket.io | 4.7.5 | WebSocket Server |

</div>

---

## 🎮 **Demo Accounts**

Try the application with these pre-configured accounts:

| Role | Email | Password |
|------|-------|----------|
| 👨‍⚕️ Patient | `patient@demo.com` | `password123` |
| 🩺 Doctor | `doctor@demo.com` | `password123` |
| 👔 Admin | `admin@demo.com` | `password123` |

---

## 📖 **Documentation**

- **[📚 Code Explanation](./CODE_EXPLANATION.md)** - Comprehensive guide to the codebase
- **[🏗️ Architecture](./ARCHITECTURE.md)** - System design and architecture
- **[🔬 Deep Dive](./DEEP_DIVE.md)** - Technical deep dive and implementation details

---

## 🎨 **Screenshots & Features**

<div align="center">

### 🔐 Secure Access Gate
Beautiful animated security entrance before accessing the application

### 👥 Multi-Role Dashboards
Customized interfaces for Patients, Doctors, and Administrators

### 🤖 AI-Powered Assistant
Intelligent chatbot for booking assistance and medical queries

### 📅 Smart Appointment Booking
Intuitive booking system with doctor search and time slot selection

### 💬 Real-Time Messaging
Instant communication between patients and doctors

### 📊 Analytics Dashboard
Comprehensive analytics and reporting for administrators

</div>

---

## 🔧 **Available Scripts**

```bash
# Install all dependencies (root, client, server)
npm install

# Start both client and server concurrently
npm start

# Start only the client (development mode)
npm run client

# Start only the server
npm run server

# Build client for production
npm run build
```

---

## 🌐 **API Endpoints**

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `POST /api/auth/logout` - User logout

### Appointments
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/doctors` - Get all doctors

### Messages
- `GET /api/messages/:appointmentId` - Get chat messages
- `POST /api/messages` - Send message

---

## 🔮 **Roadmap**

- [ ] 📹 WebRTC video calling integration
- [ ] 💳 Payment gateway (Stripe/PayPal)
- [ ] 📧 Email/SMS notifications
- [ ] 📱 Mobile app (React Native)
- [ ] 🌍 Multi-language support
- [ ] 📄 PDF prescription generation
- [ ] 🔔 Push notifications
- [ ] 📊 Advanced analytics
- [ ] 🏥 Hospital management module
- [ ] 🧬 Lab test integration

---

## 🤝 **Contributing**

We welcome contributions! Here's how you can help:

1. 🍴 Fork the repository
2. 🌿 Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. 💾 Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. 📤 Push to the branch (`git push origin feature/AmazingFeature`)
5. 🔀 Open a Pull Request

---

## 📝 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 **Acknowledgments**

- Google Gemini AI for intelligent features
- React team for the amazing framework
- Tailwind CSS for beautiful styling
- Socket.io for real-time capabilities
- All open-source contributors

---

## 📞 **Support**

Need help? Have questions?

- 📧 Email: support@docspot.com
- 💬 Discord: [Join our community](https://discord.gg/docspot)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/DOCSPOT-main/issues)
- 📖 Docs: [Documentation](./CODE_EXPLANATION.md)

---

<div align="center">

### ⭐ **Star this repository if you find it helpful!**

![Footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=12&height=120&section=footer)

**Made with ❤️ by the DOCSPOT Team**

[⬆ Back to Top](#)

</div>