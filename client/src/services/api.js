import axios from 'axios';

// Automatically detect environment:
// 1. If VITE_API_URL is set (e.g. Netlify/Vercel env var), use it.
// 2. Otherwise, use relative path '/api' which Vite proxies to localhost:5000 in dev.
const baseURL = import.meta.env.VITE_API_URL || '/api';

export const API = axios.create({ baseURL });

// Attach JWT Token to every request if available
API.interceptors.request.use((req) => {
  if (localStorage.getItem('docspot_token')) {
    req.headers.Authorization = `Bearer ${localStorage.getItem('docspot_token')}`;
  }
  return req;
});

// Auth
export const loginUser = (formData) => API.post('/auth/login', formData);
export const registerUser = (formData) => API.post('/auth/register', formData);

// Users
export const fetchUsers = () => API.get('/users');
export const updateUser = (id, updates) => API.patch(`/users/${id}`, updates);
export const deleteUser = (id) => API.delete(`/users/${id}`);
export const applyAsDoctor = (data) => API.post('/users/apply-doctor', data);

// Appointments
export const fetchAppointments = () => API.get('/appointments');
export const createAppointment = (aptData) => API.post('/appointments', aptData);
export const updateAppointment = (id, updates) => API.patch(`/appointments/${id}`, updates);
export const fetchSlots = (doctorId, date) => API.get(`/appointments/slots?doctorId=${doctorId}&date=${date}`);

export default API;