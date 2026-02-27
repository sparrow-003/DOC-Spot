import express from 'express';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { role } = req.query;

    if (role === 'doctor') {
      const doctors = await Doctor.find().populate('userId', '-password');
      return res.status(200).json(doctors);
    }

    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

router.post('/apply-doctor', async (req, res) => {
  const { userId, specialization, experience, hospital, fees, phone } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const existingDoc = await Doctor.findOne({ userId });
    if (existingDoc) return res.status(400).json({ message: 'Application already pending or approved' });

    const newDoc = new Doctor({
      userId,
      fullname: user.name,
      email: user.email,
      phone_doc: phone || user.phone,
      specialization,
      experience: Number(experience),
      hospital,
      fees: Number(fees),
      status_doc: 'pending' 
    });

    await newDoc.save();
    
    user.isDoctor = true;
    await user.save();

    res.status(201).json(newDoc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    let updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true }).select('-password');
    
    if (!updatedUser) {
        // Try updating Doctor entity directly (Admin panel often passes Doctor ID)
        const updatedDoc = await Doctor.findByIdAndUpdate(id, req.body, { new: true }).populate('userId', '-password');
        if(updatedDoc) {
            if (req.body.status_doc === 'active') {
                await User.findByIdAndUpdate(updatedDoc.userId._id, { 
                    accountStatus: 'active',
                    role: 'doctor',
                    isDoctor: true
                });
                await User.findByIdAndUpdate(updatedDoc.userId._id, {
                    $push: { notification: { message: `Congratulations! Your doctor application has been approved.`, read: false } }
                });
            }
            return res.json(updatedDoc);
        }
    }
    
    if (updatedUser && updatedUser.isDoctor) {
        const updatePayload = {};
        if (req.body.name) updatePayload.fullname = req.body.name;
        if (req.body.phone) updatePayload.phone_doc = req.body.phone;
        if (req.body.accountStatus === 'active') updatePayload.status_doc = 'active';

        if (Object.keys(updatePayload).length > 0) {
            await Doctor.findOneAndUpdate({ userId: updatedUser._id }, updatePayload);
        }
    }

    if (!updatedUser) return res.status(404).json({ message: 'User not found' });
    res.json(updatedUser);
  } catch (error) {
    res.status(404).json({ message: 'Error updating user' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findById(id);
    if (user) {
        await User.findByIdAndDelete(id);
        if (user.isDoctor) await Doctor.findOneAndDelete({ userId: id });
        return res.json({ message: 'User deleted successfully' });
    }
    
    const doc = await Doctor.findById(id);
    if (doc) {
       await Doctor.findByIdAndDelete(id);
       await User.findByIdAndUpdate(doc.userId, { isDoctor: false, role: 'patient' });
       return res.json({ message: 'Doctor profile deleted' });
    }

    res.status(404).json({ message: 'User not found' });
  } catch (error) {
    res.status(404).json({ message: 'Error deleting user' });
  }
});

export default router;