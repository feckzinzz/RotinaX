import { createClient } from '@supabase/supabase-js';
import { DEFAULT_CATEGORIES } from './constants';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type TransactionType = 'gain' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  user_id: string | null;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  category_id: string | null;
  description: string;
  date: string;
  created_at: string;
}

export type GoalType = 'financial' | 'vice' | 'other';

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  current_value: number;
  target_value: number;
  deadline: string | null;
  start_date: string | null;
  type: GoalType;
  created_at: string;
}

export interface GoalLog {
  id: string;
  goal_id: string;
  date: string;
  status: 'success' | 'failure';
}

export interface GoalHistory {
  id: string;
  goal_id: string;
  amount: number;
  description: string;
  date: string;
  created_at: string;
}

export const ensureDefaultCategories = async (userId: string) => {
  const { data: existing } = await supabase
    .from('categories')
    .select('id')
    .eq('user_id', userId)
    .limit(1);

  if (!existing || existing.length === 0) {
    const categoriesToInsert = DEFAULT_CATEGORIES.map(cat => ({
      ...cat,
      user_id: userId
    }));

    await supabase.from('categories').insert(categoriesToInsert);
    return true;
  }
  return false;
};
