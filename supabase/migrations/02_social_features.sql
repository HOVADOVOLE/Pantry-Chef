-- Přidání sloupce pro veřejné recepty
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS likes_count INTEGER DEFAULT 0;

-- Vytvoření tabulky likes (propojení uživatele a receptu)
CREATE TABLE likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  recipe_id UUID REFERENCES recipes ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(user_id, recipe_id) -- Jeden uživatel může dát like receptu jen jednou
);

-- Povolení RLS pro likes
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Politika: Každý může vidět lajky
CREATE POLICY "Lajky jsou veřejné" 
  ON likes FOR SELECT 
  USING (true);

-- Politika: Přihlášený uživatel může přidat lajk
CREATE POLICY "Uživatelé mohou lajkovat" 
  ON likes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Politika: Uživatel může odebrat SVŮJ lajk
CREATE POLICY "Uživatelé mohou odebrat svůj lajk" 
  ON likes FOR DELETE 
  USING (auth.uid() = user_id);

-- Update RLS pro recipes: Veřejné recepty může číst kdokoliv
DROP POLICY IF EXISTS "Uživatelé mohou spravovat své vlastní recepty" ON recipes;

CREATE POLICY "Vlastníci mohou spravovat své recepty"
  ON recipes FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Veřejné recepty jsou viditelné pro všechny"
  ON recipes FOR SELECT
  USING (is_public = true);

-- Funkce pro automatickou aktualizaci počtu lajků
CREATE OR REPLACE FUNCTION update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE recipes SET likes_count = likes_count + 1 WHERE id = NEW.recipe_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE recipes SET likes_count = likes_count - 1 WHERE id = OLD.recipe_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger
CREATE OR REPLACE TRIGGER on_like_change
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION update_likes_count();
