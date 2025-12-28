-- Povolení čtení profilů pro všechny (aby byly vidět u veřejných receptů)
DROP POLICY IF EXISTS "Uživatelé mohou vidět svůj vlastní profil" ON profiles;

CREATE POLICY "Profily jsou veřejně viditelné" 
  ON profiles FOR SELECT 
  USING (true);

-- Ujistíme se, že update může dělat jen vlastník
DROP POLICY IF EXISTS "Uživatelé mohou aktualizovat svůj vlastní profil" ON profiles;

CREATE POLICY "Uživatelé mohou aktualizovat svůj vlastní profil" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);
