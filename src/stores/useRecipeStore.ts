import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import type { Recipe } from '../types';

interface RecipeState {
  currentRecipe: any | null;
  savedRecipes: Recipe[];
  history: any[];
  isLoading: boolean;
  error: string | null;
  generateRecipe: (ingredients: string[], preferences?: string, language?: string) => Promise<void>;
  fetchSavedRecipes: () => Promise<void>;
  saveRecipe: (recipe: any) => Promise<Recipe>;
  deleteRecipe: (id: string) => Promise<void>;
  clearRecipe: () => void;
  addToHistory: (recipe: any) => void;
}

export const useRecipeStore = create<RecipeState>()(
  persist(
    (set, get) => ({
      currentRecipe: null,
      savedRecipes: [],
      history: [],
      isLoading: false,
      error: null,

      generateRecipe: async (ingredients: string[], preferences?: string, language: string = 'cs') => {
        set({ isLoading: true, error: null, currentRecipe: null });
        try {
          const { data: { session } } = await supabase.auth.getSession();
          
          if (!session) {
            throw new Error('Uživatel není přihlášen.');
          }

          const { data, error } = await supabase.functions.invoke('generate-recipe', {
            body: { ingredients, preferences, language },
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          });

          if (error) throw error;
          if (data.error) throw new Error(data.error);

          set((state) => ({ 
            currentRecipe: data,
            history: [data, ...state.history].slice(0, 10) // Keep last 10 recipes
          }));
        } catch (error: any) {
          console.error('Recipe generation error:', error);
          set({ error: error.message || 'Nepodařilo se vygenerovat recept.' });
        } finally {
          set({ isLoading: false });
        }
      },

      fetchSavedRecipes: async () => {
        set({ isLoading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) throw new Error('Uživatel není přihlášen');

          const { data, error } = await supabase
            .from('recipes')
            .select('*')
            .eq('user_id', user.id) // Ensure we only get our own recipes
            .order('created_at', { ascending: false });

          if (error) throw error;
          set({ savedRecipes: data as Recipe[] });
        } catch (error: any) {
          set({ error: error.message });
        } finally {
          set({ isLoading: false });
        }
      },

      saveRecipe: async (recipe: any) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) throw new Error('Uživatel není přihlášen');

          const { data, error } = await supabase
            .from('recipes')
            .insert({
              user_id: user.id,
              title: recipe.title,
              content: recipe,
            })
            .select()
            .single();

          if (error) throw error;
          set((state) => ({ savedRecipes: [data as Recipe, ...state.savedRecipes] }));
          return data as Recipe;
        } catch (error: any) {
          set({ error: error.message });
          throw error;
        }
      },

      deleteRecipe: async (id: string) => {
        // Optimistic update: Remove locally immediately
        const originalRecipes = get().savedRecipes;
        set((state) => ({ 
          savedRecipes: state.savedRecipes.filter(r => r.id !== id) 
        }));

        try {
          const { error } = await supabase
            .from('recipes')
            .delete()
            .eq('id', id);

          if (error) throw error;
        } catch (error: any) {
          // Rollback if failed
          set({ savedRecipes: originalRecipes, error: error.message });
        }
      },

      clearRecipe: () => set({ currentRecipe: null, error: null }),

      addToHistory: (recipe: any) => set((state) => ({
        history: [recipe, ...state.history].slice(0, 10)
      })),
    }),
    {
      name: 'recipe-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ history: state.history }), // Only persist history
    }
  )
);
