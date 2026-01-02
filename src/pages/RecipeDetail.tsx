import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Lock, Unlock } from 'lucide-react';
import { useRecipeStore } from '../stores/useRecipeStore';
import RecipeCard from '../components/RecipeCard';
import { useTranslation } from 'react-i18next';

/**
 * Stránka s detailem konkrétního receptu.
 */
export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { savedRecipes, fetchSavedRecipes, isLoading } = useRecipeStore();
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isWakelockActive, setIsWakelockActive] = useState(false);

  useEffect(() => {
    if (savedRecipes.length === 0) {
      fetchSavedRecipes();
    }
  }, [fetchSavedRecipes, savedRecipes.length]);

  const recipe = savedRecipes.find((r) => r.id === id);

  /**
   * Funkce pro udržení zapnuté obrazovky (Wake Lock API).
   */
  const toggleWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        if (!isWakelockActive) {
          const lock = await navigator.wakeLock.request('screen');
          setWakeLock(lock);
          setIsWakelockActive(true);
          
          lock.addEventListener('release', () => {
            setIsWakelockActive(false);
          });
        } else {
          if (wakeLock) {
            await wakeLock.release();
            setWakeLock(null);
          }
          setIsWakelockActive(false);
        }
      } catch (err: any) {
        console.error(`${err.name}, ${err.message}`);
      }
    } else {
      alert('Wake Lock API není ve vašem prohlížeči podporováno.');
    }
  };

  // Uvolnění zámku při opuštění stránky
  useEffect(() => {
    return () => {
      if (wakeLock) {
        wakeLock.release();
      }
    };
  }, [wakeLock]);

  if (isLoading && !recipe) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-display font-bold mb-4">Recept nebyl nalezen</h2>
        <button className="btn btn-primary" onClick={() => navigate('/saved')}>
          Zpět do kuchařky
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <button 
          className="btn btn-ghost btn-sm gap-2 hover:bg-base-200"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft className="w-4 h-4" /> {t('common.back')}
        </button>

        <button 
          onClick={toggleWakeLock}
          className={`btn btn-sm gap-2 ${isWakelockActive ? 'btn-secondary shadow-md' : 'btn-ghost opacity-60'}`}
          title={isWakelockActive ? "Obrazovka zůstane zapnutá" : "Udržet zapnutou obrazovku"}
        >
          {isWakelockActive ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
          <span className="hidden sm:inline">
            {isWakelockActive ? "Obrazovka zamčena" : "Udržet obrazovku"}
          </span>
        </button>
      </div>

      <RecipeCard 
        recipe={{ ...recipe.content, id: recipe.id, is_public: recipe.is_public }} 
        isSaved={true} 
      />
    </div>
  );
}
