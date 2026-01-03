import { useEffect, useState } from 'react';
import { useSocialStore } from '../stores/useSocialStore';
import { useRecipeStore } from '../stores/useRecipeStore';
import { useToastStore } from '../stores/useToastStore';
import { User, Mail, Globe, Heart, ChevronRight, Settings, Save, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

/**
 * Stránka profilu uživatele se zobrazením jeho veřejných receptů a statistik.
 */
export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const { publicRecipes, fetchPublicRecipes } = useSocialStore();
  const { savedRecipes, fetchSavedRecipes } = useRecipeStore();
  const addToast = useToastStore(state => state.addToast);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        setProfile(profileData);
        setNewUsername(profileData?.username || user.email?.split('@')[0] || '');
      }
    };

    loadData();
    fetchPublicRecipes();
    fetchSavedRecipes();
  }, [fetchPublicRecipes, fetchSavedRecipes]);

  const handleSaveProfile = async () => {
    if (!user || isSaving) return;
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          username: newUsername,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      setProfile({ ...profile, username: newUsername });
      setIsEditing(false);
      addToast('Profil byl úspěšně aktualizován', 'success');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      addToast('Nepodařilo se aktualizovat profil', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Filtrujeme pouze recepty aktuálního uživatele, které jsou veřejné
  const myPublicRecipes = publicRecipes.filter(r => r.user_id === user?.id);
  
  const totalLikes = myPublicRecipes.reduce((acc, curr) => acc + (curr.likes_count || 0), 0);

  if (!user) return (
    <div className="flex justify-center py-20">
      <span className="loading loading-spinner loading-lg text-primary"></span>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-fade-in">
      {/* Header Profilu */}
      <div className="bg-base-100 rounded-[3rem] p-8 md:p-12 shadow-xl border border-base-200 mb-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="w-32 h-32 rounded-full bg-base-300 flex items-center justify-center border-4 border-base-100 shadow-lg overflow-hidden shrink-0">
            <User className="w-16 h-16 text-base-content/40" />
          </div>
          
          <div className="text-center md:text-left flex-grow">
            {isEditing ? (
              <div className="flex flex-col gap-2 max-w-xs mx-auto md:mx-0">
                <input 
                  type="text"
                  className="input input-bordered w-full font-display font-bold text-2xl"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Uživatelské jméno"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveProfile}
                    className="btn btn-primary btn-sm rounded-xl text-white flex-1"
                    disabled={isSaving}
                  >
                    {isSaving ? <span className="loading loading-spinner loading-xs"></span> : <Save className="w-4 h-4 mr-1" />}
                    Uložit
                  </button>
                  <button 
                    onClick={() => {
                      setIsEditing(false);
                      setNewUsername(profile?.username || user.email?.split('@')[0] || '');
                    }}
                    className="btn btn-ghost btn-sm rounded-xl flex-1"
                    disabled={isSaving}
                  >
                    <X className="w-4 h-4 mr-1" /> Zrušit
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-base-content mb-2 flex items-center justify-center md:justify-start gap-3">
                  {profile?.username || user.email?.split('@')[0]}
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="btn btn-ghost btn-circle btn-sm opacity-20 hover:opacity-100"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </h2>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm font-medium opacity-60">
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" /> {user.email}
                  </div>
                  <div className="flex items-center gap-1 text-primary font-bold">
                    <Globe className="w-4 h-4" /> Aktivní kuchař
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 shrink-0">
            <div className="bg-base-200/50 p-4 rounded-3xl text-center border border-base-200 backdrop-blur-sm">
              <div className="text-2xl font-black text-primary">{savedRecipes.length}</div>
              <div className="text-[10px] uppercase font-bold tracking-widest opacity-50">Uloženo</div>
            </div>
            <div className="bg-base-200/50 p-4 rounded-3xl text-center border border-base-200 backdrop-blur-sm">
              <div className="text-2xl font-black text-secondary">{totalLikes}</div>
              <div className="text-[10px] uppercase font-bold tracking-widest opacity-50">Lajků</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Postranní panel */}
        <div className="lg:col-span-1 space-y-6">
          <h3 className="text-xl font-display font-bold text-base-content px-2">Nastavení</h3>
          <div className="menu bg-base-100 rounded-3xl shadow-sm border border-base-200 p-2">
            <li><a className="py-4 rounded-2xl gap-3" onClick={() => setIsEditing(true)}><Settings className="w-5 h-5 opacity-40" /> Upravit profil</a></li>
            <li><a className="py-4 rounded-2xl gap-3 text-error hover:bg-error/10" onClick={() => supabase.auth.signOut()}><Globe className="w-5 h-5 opacity-40" /> Odhlásit se</a></li>
          </div>
        </div>

        {/* Hlavní obsah - Moje veřejné recepty */}
        <div className="lg:col-span-2">
          <h3 className="text-2xl font-display font-bold text-base-content mb-8 px-2 flex items-center gap-3">
            Moje veřejné recepty
            <span className="badge badge-primary text-white font-bold">{myPublicRecipes.length}</span>
          </h3>

          {myPublicRecipes.length === 0 ? (
            <div className="bg-base-200/30 border-2 border-dashed border-base-300 rounded-[2rem] p-12 text-center">
              <p className="text-base-content/40 mb-6">Zatím jste nezveřejnili žádný recept pro komunitu.</p>
              <button 
                className="btn btn-outline btn-primary rounded-xl"
                onClick={() => navigate('/saved')}
              >
                Přejít do kuchařky
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myPublicRecipes.map(recipe => (
                <div 
                  key={recipe.id}
                  onClick={() => navigate(`/recipe/${recipe.id}`)}
                  className="bg-base-100 p-6 rounded-3xl border border-base-200 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center justify-between"
                >
                  <div className="flex flex-col gap-1 overflow-hidden">
                    <span className="font-bold text-base-content group-hover:text-primary transition-colors truncate">{recipe.title}</span>
                    <div className="flex items-center gap-3 text-xs opacity-50 font-medium">
                      <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> Veřejný</span>
                      <span className="flex items-center gap-1 text-secondary font-bold"><Heart className="w-3 h-3 fill-current" /> {recipe.likes_count || 0}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-base-content/20 group-hover:translate-x-1 transition-transform" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
