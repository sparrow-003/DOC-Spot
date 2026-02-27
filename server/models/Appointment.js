import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientName: String, 
  
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true }, 
  doctorName: String, 
  doctorAvatar: String,
  
  date: { type: String, required: true },
  time: { type: String, required: true },
  reason: String,
  
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'in_progress', 'rejected', 'completed'], 
    default: 'pending' 
  },
  status_appt: { type: String },
  
  type: { type: String, default: 'Online' },
  fee: Number,
  tipAmount: { type: Number, default: 0 },
  aiSummary: String,
  isReviewed: { type: Boolean, default: false },
  prescription: String,
  
  document: { type: String }, 
  notification: [{ type: String }] 
}, { timestamps: true });

export default mongoose.model('Appointment', appointmentSchema);