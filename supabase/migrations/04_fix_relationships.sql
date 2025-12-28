-- Oprava relace pro PostgREST: Přidání cizího klíče z recipes na profiles
-- Protože recipes.user_id už existuje a odkazuje na auth.users, 
-- přidáme explicitní odkaz na public.profiles pro snazší JOINy.

ALTER TABLE recipes
  ADD CONSTRAINT recipes_user_id_fkey_profiles
  FOREIGN KEY (user_id)
  REFERENCES profiles(id)
  ON DELETE CASCADE;
