import { create } from 'zustand';
import { api } from '../api/axios.js';

export const useAuth = create((set) => ({
  user: null,
  loading: true,
  async hydrate() {
    const { data } = await api.get('/api/auth/me');
    set({ user: data.user, loading: false });
  },
  async login(email, password) {
    const { data } = await api.post('/api/auth/login', { email, password });
    set({ user: data.user });
  },
  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload);
    set({ user: data.user });
  },
  async logout() {
    await api.post('/api/auth/logout');
    set({ user: null });
  }
}));
