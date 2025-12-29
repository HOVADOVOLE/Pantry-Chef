export interface PantryItem {
  id: string;
  user_id: string;
  name: string;
  quantity?: string | null;
  unit?: string | null;
  category?: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  username: string | null;
  avatar_url: string | null;
  dietary_preferences: string[] | null;
  updated_at: string;
}

export interface Recipe {
  id: string;
  user_id: string;
  title: string;
  content: any; // JSONB
  is_favorite: boolean;
  is_public: boolean;
  likes_count: number;
  created_at: string;
}

export interface Like {
  id: string;
  user_id: string;
  recipe_id: string;
  created_at: string;
}
