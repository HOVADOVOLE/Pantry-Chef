import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { PantryItem } from '../types';

interface PantryState {
  items: PantryItem[];
  isLoading: boolean;
  error: string | null;
  fetchItems: () => Promise<void>;
  addItem: (name: string, quantity?: string, unit?: string, category?: string) => Promise<void>;
  addItems: (names: string[]) => Promise<void>;
  updateItem: (id: string, updates: Partial<PantryItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
}

export const usePantryStore = create<PantryState>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,

  fetchItems: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('pantry_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ items: data as PantryItem[] });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (name: string, quantity?: string, unit?: string, category: string = 'ostatní') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Uživatel není přihlášen');

      const newItem = {
        user_id: user.id,
        name: name.trim(),
        quantity: quantity?.trim() || null,
        unit: unit?.trim() || null,
        category: category.trim(),
      };

      const { data, error } = await supabase
        .from('pantry_items')
        .insert(newItem)
        .select()
        .single();

      if (error) throw error;

      set((state) => ({ items: [data as PantryItem, ...state.items] }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  addItems: async (names: string[]) => {
    if (names.length === 0) return;
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Uživatel není přihlášen');

      const newItems = names.map(name => ({
        user_id: user.id,
        name: name.trim(),
        category: 'ostatní'
      }));

      const { data, error } = await supabase
        .from('pantry_items')
        .insert(newItems)
        .select();

      if (error) throw error;

      set((state) => ({ items: [...(data as PantryItem[]), ...state.items] }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  updateItem: async (id: string, updates: Partial<PantryItem>) => {
    try {
      const { error } = await supabase
        .from('pantry_items')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      set((state) => ({
        items: state.items.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteItem: async (id: string) => {
    // Optimistický delete
    const originalItems = get().items;
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }));

    try {
      const { error } = await supabase
        .from('pantry_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error: any) {
      // Rollback
      set({ items: originalItems, error: error.message });
    }
  },
}));
