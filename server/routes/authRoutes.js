import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, phone, role, ...rest } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 12);
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(rest.name)}&background=random`;
    
    // Doctors are disabled by default until admin approval
    const initialStatus = role === 'doctor' ? 'disabled' : 'active';

    const newUser = await User.create({ 
      ...rest, 
      email, 
      password: hashedPassword,
      phone,
      role: role || 'patient',
      isDoctor: role === 'doctor',
      type: role === 'admin' ? 'admin' : 'patient',
      avatar,
      accountStatus: initialStatus 
    });

    if (role === 'doctor') {
      await Doctor.create({
        userId: newUser._id,
        fullname: newUser.name,
        email: newUser.email,
        phone_doc: phone,
        specialization: 'General Physician', 
        fees: 100, 
        hospital: 'DocSpot Virtual Clinic',
        status_doc: 'pending' 
      });
    }

    const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

    res.status(201).json({ result: newUser, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Registration failed', error });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(400).json({ message: 'Invalid credentials' });

    if (user.accountStatus === 'disabled') {
      return res.status(403).json({ message: 'Account is pending approval or disabled. Contact Admin.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

    user.lastLogin = new Date();
    await user.save();

    res.status(200).json({ result: user, token });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
});

export default router;