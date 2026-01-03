import { create } from "zustand";
import { supabase } from "../lib/supabase";
import type { Recipe } from "../types";

interface SocialState {
  publicRecipes: Recipe[];
  isLoading: boolean;
  error: string | null;
  fetchPublicRecipes: () => Promise<void>;
  subscribeToPublicRecipes: () => () => void;
  toggleLike: (recipeId: string) => Promise<void>;
  publishRecipe: (recipeId: string, isPublic: boolean) => Promise<void>;
}

export const useSocialStore = create<SocialState>((set) => ({
  publicRecipes: [],
  isLoading: false,
  error: null,

  fetchPublicRecipes: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("*, profiles(username, avatar_url)")
        .eq("is_public", true)
        .order("likes_count", { ascending: false })
        .limit(50);

      if (error) throw error;
      set({ publicRecipes: data as any[] }); // Cast to any because of join
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  subscribeToPublicRecipes: () => {
    const channel = supabase
      .channel('public-recipes-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'recipes',
          filter: 'is_public=eq.true'
        },
        () => {
          // Re-fetch when something changes
          // In a more complex app, we'd update state locally, 
          // but for now, simple re-fetch is most reliable for joins.
          const fetch = useSocialStore.getState().fetchPublicRecipes;
          fetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  toggleLike: async (recipeId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Nutné přihlášení");

      // Check if liked
      const { data: existingLike } = await supabase
        .from("likes")
        .select("id")
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId)
        .single();

      if (existingLike) {
        // Unlike
        await supabase.from("likes").delete().eq("id", existingLike.id);

        // Optimistic update
        set((state) => ({
          publicRecipes: state.publicRecipes.map((r) =>
            r.id === recipeId
              ? { ...r, likes_count: (r.likes_count || 0) - 1 }
              : r,
          ),
        }));
      } else {
        // Like
        await supabase
          .from("likes")
          .insert({ user_id: user.id, recipe_id: recipeId });

        // Optimistic update
        set((state) => ({
          publicRecipes: state.publicRecipes.map((r) =>
            r.id === recipeId
              ? { ...r, likes_count: (r.likes_count || 0) + 1 }
              : r,
          ),
        }));
      }
    } catch (error: any) {
      console.error("Like error:", error);
    }
  },

  publishRecipe: async (recipeId: string, isPublic: boolean) => {
    try {
      const { error } = await supabase
        .from("recipes")
        .update({ is_public: isPublic })
        .eq("id", recipeId);

      if (error) throw error;
    } catch (error: any) {
      console.error("Publish error:", error);
      throw error;
    }
  },
}));
