import { create } from 'zustand';
import { api } from '../api/axios.js';

export const spripeAuth = create((set) => ({
  user: null,
  loading: true,
  async stripeCheckout(plan) {
    const { data } = await api.post('/api/stripe/checkout', { plan: plan });
    return data;
  }
}));
