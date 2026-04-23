import { Category } from './supabase';

export const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'user_id'>[] = [
  { name: 'Mercado', icon: 'ShoppingCart', color: '#10B981' },
  { name: 'Delivery', icon: 'Pizza', color: '#EA1D2C' },
  { name: 'Transporte', icon: 'Car', color: '#3B82F6' },
  { name: 'Saúde', icon: 'HeartPulse', color: '#F43F5E' },
  { name: 'Compra Online', icon: 'ShoppingBag', color: '#EC4899' },
  { name: 'Lazer', icon: 'Ticket', color: '#A855F7' },
  { name: 'Outros', icon: 'MoreHorizontal', color: '#64748B' },
];
