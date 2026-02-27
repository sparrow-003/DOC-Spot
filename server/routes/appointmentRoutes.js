import express from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.find()
        .populate('patientId', 'name email phone') 
        .populate({
            path: 'doctorId', 
            populate: { path: 'userId', select: 'name email avatar' } 
        })
        .sort({ createdAt: -1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

router.get('/slots', async (req, res) => {
  const { doctorId, date } = req.query;
  if (!doctorId || !date) return res.status(400).json({ message: "Missing params" });

  try {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const dayName = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
    
    if (!doctor.availableDays || !doctor.availableDays.includes(dayName)) {
      return res.json([]);
    }

    const slots = [];
    let startHour = parseInt(doctor.startTime.split(':')[0]);
    const endHour = parseInt(doctor.endTime.split(':')[0]);

    for (let h = startHour; h < endHour; h++) {
      const timeStr = `${h.toString().padStart(2, '0')}:00`;
      slots.push(timeStr);
    }

    const appointments = await Appointment.find({
      doctorId: doctor._id,
      date: date,
      status: { $ne: 'rejected' }
    });

    const bookedTimes = appointments.map(a => a.time);

    const result = slots.map(time => ({
      time,
      available: !bookedTimes.includes(time)
    }));

    res.json(result);

  } catch (e) {
    console.error(e);
    res.status(500).json({ message: e.message });
  }
});

router.post('/', async (req, res) => {
  const appointmentData = req.body;
  
  try {
    const doctorDoc = await Doctor.findById(appointmentData.doctorId);
    if (!doctorDoc) return res.status(404).json({ message: "Doctor not found" });

    const newAppointment = new Appointment({
        ...appointmentData,
        doctorId: doctorDoc._id,
        status_appt: 'pending'
    });

    await newAppointment.save();

    await User.findByIdAndUpdate(doctorDoc.userId, {
        $push: { 
            notification: { 
                message: `New booking: ${appointmentData.patientName} (${appointmentData.date} @ ${appointmentData.time})`,
                date: new Date(),
                read: false
            } 
        }
    });

    res.status(201).json(newAppointment);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const updates = { ...req.body };
    if (updates.status) updates.status_appt = updates.status;

    const updated = await Appointment.findByIdAndUpdate(id, updates, { new: true });
    
    if (updated && updates.status) {
        await User.findByIdAndUpdate(updated.patientId, {
            $push: { 
                notification: { 
                    message: `Appointment ${updates.status.toUpperCase()}: ${updated.date} @ ${updated.time}`,
                    date: new Date(),
                    read: false
                } 
            }
        });
    }

    res.json(updated);
  } catch (error) {
    res.status(404).json({ message: 'Appointment not found' });
  }
});

export default router;