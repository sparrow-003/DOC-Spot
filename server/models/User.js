import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String }, 
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  isDoctor: { type: Boolean, default: false }, 
  type: { type: String, default: 'patient' }, 
  avatar: { type: String },
  accountStatus: { type: String, enum: ['active', 'disabled'], default: 'active' },
  
  notification: [{
    message: String,
    date: { type: Date, default: Date.now },
    read: { type: Boolean, default: false }
  }],
  
  age: Number,
  gender: String,
  bloodGroup: String,
  medicalStatus: { type: String, default: 'Healthy' },
  healthProfile: {
    height: String,
    weight: String,
    chronicConditions: [String],
    allergies: [String]
  },

  lastLogin: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('User', userSchema);