import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  fullname: { type: String },
  email: { type: String },
  phone_doc: { type: String },
  specialization: { type: String, required: true },
  experience: { type: Number, default: 0 },
  hospital: { type: String }, 
  fees: { type: Number, required: true },
  rating: { type: Number, default: 5.0 },
  reviews: { type: Number, default: 0 },
  about: { type: String },
  
  availableDays: [String],
  startTime: { type: String, default: "09:00" },
  endTime: { type: String, default: "17:00" },
  timing: { type: String },
  
  status_doc: { type: String, default: 'pending' } 
}, { timestamps: true });

export default mongoose.model('Doctor', doctorSchema);