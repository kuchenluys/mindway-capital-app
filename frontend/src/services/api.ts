import axios, { AxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Cliente HTTP con el token de sesión incluido automáticamente
export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Convierte cualquier error de la API en un texto legible
export const apiError = (err: unknown): string => {
  const e = err as AxiosError<{ message?: string; errors?: { msg: string }[] }>;
  const data = e?.response?.data;
  if (data?.errors?.length) return data.errors.map((x) => x.msg).join('. ');
  if (data?.message) return data.message;
  if (e?.message === 'Network Error') return 'No hay conexión con el servidor (¿está abierto el backend?)';
  return 'Ocurrió un error inesperado';
};
