import { supabase } from './supabase';

export const mockDb = {
  getConnectionStatus: () => ({ type: 'Supabase Connected', status: 'Online' }),

  login: async (email, password) => {
    try {
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (error) throw error;
      if (!users) throw new Error('Invalid credentials');

      if (users.password !== password) {
        throw new Error('Invalid credentials');
      }

      if (users.account_status === 'disabled' || users.account_status === 'pending') {
        throw new Error('Account is pending approval or disabled. Contact Admin.');
      }

      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', users.id);

      const user = { ...users, id: users.id };
      localStorage.setItem('docspot_session', JSON.stringify(user));
      localStorage.setItem('docspot_user_id', user.id);

      return user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  logout: async () => {
    localStorage.removeItem('docspot_session');
    localStorage.removeItem('docspot_user_id');
  },

  getSession: async () => {
    const user = localStorage.getItem('docspot_session');
    return user ? JSON.parse(user) : null;
  },

  registerPatient: async (name, email, password, age, gender, bloodGroup, phone) => {
    try {
      const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

      const { data, error } = await supabase
        .from('users')
        .insert([{
          name,
          email,
          password,
          phone,
          age,
          gender,
          blood_group: bloodGroup,
          role: 'patient',
          avatar,
          account_status: 'active'
        }])
        .select()
        .single();

      if (error) throw error;

      const user = { ...data, id: data.id };
      localStorage.setItem('docspot_session', JSON.stringify(user));
      localStorage.setItem('docspot_user_id', user.id);

      return user;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  applyAsDoctor: async (applicationData) => {
    try {
      const { data: doctor, error } = await supabase
        .from('doctors')
        .insert([{
          user_id: applicationData.userId,
          fullname: applicationData.name || 'Doctor',
          email: applicationData.email || '',
          phone_doc: applicationData.phone,
          specialization: applicationData.specialization,
          experience: Number(applicationData.experience) || 0,
          hospital: applicationData.hospital || '',
          fees: Number(applicationData.fees) || 0,
          status_doc: 'pending',
          available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
          start_time: '09:00',
          end_time: '17:00'
        }])
        .select()
        .single();

      if (error) throw error;

      await supabase
        .from('users')
        .update({ is_doctor: true })
        .eq('id', applicationData.userId);

      return doctor;
    } catch (error) {
      console.error('Apply as doctor error:', error);
      throw error;
    }
  },

  getAllUsers: async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data.map(u => ({ ...u, id: u.id }));
    } catch (error) {
      console.error('Get all users error:', error);
      return [];
    }
  },

  getDoctors: async () => {
    try {
      const { data, error } = await supabase
        .from('doctors')
        .select(`*`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const doctorsWithUsers = await Promise.all(data.map(async (doc) => {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', doc.user_id)
          .maybeSingle();

        return {
          id: doc.id,
          userId: doc.user_id,
          name: doc.fullname || userData?.name,
          email: doc.email || userData?.email,
          avatar: userData?.avatar,
          phone: doc.phone_doc,
          specialization: doc.specialization,
          hospital: doc.hospital,
          fees: doc.fees,
          experience: doc.experience,
          rating: doc.rating,
          reviews: doc.reviews,
          about: doc.about,
          availableDays: doc.available_days || [],
          startTime: doc.start_time,
          endTime: doc.end_time,
          accountStatus: doc.status_doc
        };
      }));

      return doctorsWithUsers;
    } catch (error) {
      console.error('Get doctors error:', error);
      return [];
    }
  },

  updateUser: async (id, updates) => {
    try {
      const mappedUpdates = {
        name: updates.name,
        email: updates.email,
        phone: updates.phone,
        age: updates.age,
        gender: updates.gender,
        blood_group: updates.bloodGroup,
        medical_status: updates.medicalStatus,
        health_profile: updates.healthProfile,
        avatar: updates.avatar,
        account_status: updates.account_status,
        role: updates.role
      };

      Object.keys(mappedUpdates).forEach(key => mappedUpdates[key] === undefined && delete mappedUpdates[key]);

      const { data, error } = await supabase
        .from('users')
        .update(mappedUpdates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        const doctorUpdates = {
          fullname: updates.name,
          email: updates.email,
          phone_doc: updates.phone,
          status_doc: updates.status_doc || updates.accountStatus
        };

        Object.keys(doctorUpdates).forEach(key => doctorUpdates[key] === undefined && delete doctorUpdates[key]);

        const { data: doctor, error: docError } = await supabase
          .from('doctors')
          .update(doctorUpdates)
          .eq('id', id)
          .select()
          .single();

        if (docError) throw docError;
        return { ...doctor, id: doctor.id };
      }

      const updated = { ...data, id: data.id };
      const session = JSON.parse(localStorage.getItem('docspot_session') || '{}');
      if (session.id === id) {
        localStorage.setItem('docspot_session', JSON.stringify(updated));
      }

      return updated;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },

  createAppointment: async (apt) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert([{
          patient_id: apt.patientId,
          patient_name: apt.patientName,
          doctor_id: apt.doctorId,
          doctor_name: apt.doctorName,
          doctor_avatar: apt.doctorAvatar,
          date: apt.date,
          time: apt.time,
          reason: apt.reason,
          type: apt.type || 'Online',
          fee: apt.fee,
          ai_summary: apt.aiSummary,
          document: apt.document,
          status: 'pending'
        }])
        .select()
        .single();

      if (error) throw error;
      return { ...data, id: data.id };
    } catch (error) {
      console.error('Create appointment error:', error);
      throw error;
    }
  },

  getAppointments: async (userId, role) => {
    try {
      let query = supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (role === 'patient') {
        query = query.eq('patient_id', userId);
      } else if (role === 'doctor') {
        const { data: doctors } = await supabase
          .from('doctors')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (doctors) {
          query = query.eq('doctor_id', doctors.id);
        }
      }

      const { data, error } = await query;
      if (error) throw error;

      return data.map(a => ({ ...a, id: a.id }));
    } catch (error) {
      console.error('Get appointments error:', error);
      return [];
    }
  },

  getAllAppointments: async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data.map(a => ({ ...a, id: a.id }));
    } catch (error) {
      console.error('Get all appointments error:', error);
      return [];
    }
  },

  updateAppointmentStatus: async (id, status, extras = {}) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status, ...extras })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Update appointment status error:', error);
      throw error;
    }
  },

  generateSlots: async (doctorId, date) => {
    try {
      const { data: doctor, error: docError } = await supabase
        .from('doctors')
        .select('*')
        .eq('id', doctorId)
        .maybeSingle();

      if (docError || !doctor) return [];

      const dayName = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });

      if (!doctor.available_days || !doctor.available_days.includes(dayName)) {
        return [];
      }

      const slots = [];
      let startHour = parseInt(doctor.start_time?.split(':')[0] || '09');
      const endHour = parseInt(doctor.end_time?.split(':')[0] || '17');

      for (let h = startHour; h < endHour; h++) {
        const timeStr = `${h.toString().padStart(2, '0')}:00`;
        slots.push(timeStr);
      }

      const { data: appointments, error: aptError } = await supabase
        .from('appointments')
        .select('time')
        .eq('doctor_id', doctorId)
        .eq('date', date)
        .neq('status', 'rejected');

      if (aptError) throw aptError;

      const bookedTimes = appointments.map(a => a.time);

      return slots.map(time => ({
        time,
        available: !bookedTimes.includes(time)
      }));
    } catch (error) {
      console.error('Generate slots error:', error);
      return [];
    }
  },

  getAppointmentById: async (id) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data ? { ...data, id: data.id } : null;
    } catch (error) {
      console.error('Get appointment by id error:', error);
      return null;
    }
  },

  getMessages: async (appointmentId) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('appointment_id', appointmentId)
        .order('timestamp', { ascending: true });

      if (error) throw error;
      return data.map(m => ({ ...m, id: m.id }));
    } catch (error) {
      console.error('Get messages error:', error);
      return [];
    }
  },

  sendMessage: async (message) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          appointment_id: message.appointmentId,
          sender_id: message.senderId,
          sender_name: message.senderName,
          text: message.text,
          is_ai: message.isAi || false,
          timestamp: message.timestamp || Date.now()
        }])
        .select()
        .single();

      if (error) throw error;
      return { ...data, id: data.id };
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  getActiveCall: () => null,
  initiateCall: async () => ({ id: 'call-1', status: 'ringing' }),
  answerCall: async () => { },
  rejectCall: async () => { },
  endCall: async () => { },

  getChatHistory: async () => [],
  saveMessage: async () => { },
  getSystemLogs: async () => [],
  getCallRecords: async () => [],
  getDoctorRevenue: async (doctorId) => 1250,
  addReview: async () => { },
  addTip: async () => { },
  deleteCallRecord: async () => { },

  getAnalytics: async () => {
    try {
      const { data: usersData } = await supabase.from('users').select('id');
      const { data: appointmentsData } = await supabase.from('appointments').select('fee');

      return {
        users: { total: usersData?.length || 0, today: 2, week: 5, month: usersData?.length || 10 },
        finance: {
          total: appointmentsData?.reduce((sum, a) => sum + (a.fee || 0), 0) || 5000,
          today: 200,
          week: 1500,
          month: 5000
        }
      };
    } catch (error) {
      return {
        users: { total: 10, today: 2, week: 5, month: 10 },
        finance: { total: 5000, today: 200, week: 1500, month: 5000 }
      };
    }
  },

  getDeepContext: async (user) => {
    try {
      const doctors = await mockDb.getDoctors();
      const appointments = await mockDb.getAppointments(user.id, user.role);

      return `
USER PROFILE:
- Name: ${user.name}
- Role: ${user.role}
- Email: ${user.email}

AVAILABLE DOCTORS (${doctors.length}):
${doctors.slice(0, 5).map(d => `- ${d.name} (${d.specialization}) - $${d.fees}`).join('\n')}

RECENT APPOINTMENTS (${appointments.length}):
${appointments.slice(0, 3).map(a => `- ${a.date} at ${a.time} with ${a.doctor_name}`).join('\n')}
      `.trim();
    } catch (error) {
      return `Context for ${user.name}`;
    }
  }
};
