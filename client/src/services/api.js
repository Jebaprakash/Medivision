/**
 * MediVision AI — Centralized Axios API Service
 *
 * All API calls are made through this module so that
 * auth tokens and base URLs are managed in one place.
 */
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
    timeout: 60000, // 60 s — AI analysis can be slow
});

// ---- Attach JWT token to every request (if present) ----
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('medivision_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ---- Global response error handler ----
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid — clear local state
            localStorage.removeItem('medivision_token');
            localStorage.removeItem('medivision_user');
            window.location.href = '/auth';
        }
        return Promise.reject(error);
    }
);

// ================================================================
// Auth
// ================================================================
export const register = (name, email, password) =>
    api.post('/auth/register', { name, email, password });

export const login = (email, password) =>
    api.post('/auth/login', { email, password });

// ================================================================
// Diagnosis
// ================================================================
export const submitDiagnosis = (formData) =>
    api.post('/diagnose', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

// ================================================================
// Hospitals
// ================================================================
export const fetchHospitals = (lat, lng, radius = 50) =>
    api.get('/hospitals', { params: { lat, lng, radius } });

// ================================================================
// History
// ================================================================
export const fetchHistory = (userId, page = 1, limit = 10) =>
    api.get(`/history/${userId}`, { params: { page, limit } });

export default api;
