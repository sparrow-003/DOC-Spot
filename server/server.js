import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

app.use(cors({
  origin: "*", // Allow all for development flexibility
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
  credentials: true
}));

app.use(express.json());

// Database Connection
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/docspot';

mongoose.connect(MONGO_URI)
  .then(() => console.log('🟢 MongoDB Connected'))
  .catch(err => console.error('🔴 MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.send('DocSpot API Server is Running');
});

// Socket.io for Real-time Signaling
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

io.on('connection', (socket) => {
  console.log(`⚡ Socket Connected: ${socket.id}`);
  
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});