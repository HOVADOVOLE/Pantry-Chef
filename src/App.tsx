import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import Layout from "./layouts/Layout";
import AuthComponent from "./components/Auth";
import PantryManager from "./components/PantryManager";
import RecipeGenerator from "./components/RecipeGenerator";
import Cookbook from "./components/Cookbook";
import CommunityFeed from "./components/CommunityFeed";
import Dashboard from "./pages/Dashboard";
import RecipeDetail from "./pages/RecipeDetail";
import Profile from "./pages/Profile";
import ToastContainer from "./components/ToastContainer";
import { usePantryStore } from "./stores/usePantryStore";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/**
 * Hlavní komponenta aplikace.
 * Řídí stav autentizace a routování.
 */
function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const fetchPantryItems = usePantryStore((state) => state.fetchItems);

  useEffect(() => {
    // Načtení aktuální relace při startu
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Posluchač změn stavu autentizace
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Načtení dat spíže po přihlášení
  useEffect(() => {
    if (session) {
      fetchPantryItems();
    }
  }, [session, fetchPantryItems]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Layout session={session}>
        <ToastContainer />
        {!session ? (
          <AuthComponent />
        ) : (
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pantry" element={<PantryManager />} />
            <Route path="/recipes" element={<RecipeGenerator />} />
            <Route path="/recipe/:id" element={<RecipeDetail />} />
            <Route path="/saved" element={<Cookbook />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/cookbook" element={<Navigate to="/saved" replace />} />
            <Route path="/inspiration" element={<CommunityFeed />} />
            <Route path="/community" element={<Navigate to="/inspiration" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </Layout>
    </BrowserRouter>
  );
}

export default App;