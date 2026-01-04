import { useState } from 'react';
import { Wand2, AlertTriangle, ChefHat, Filter, Clock, ArrowRight, ArrowLeft } from 'lucide-react';
import { usePantryStore } from '../stores/usePantryStore';
import { useRecipeStore } from '../stores/useRecipeStore';
import RecipeCard from './RecipeCard';
import { useTranslation } from 'react-i18next';

/**
 * Hlavní komponenta pro generování receptů pomocí AI.
 */
export default function RecipeGenerator() {
  const { items } = usePantryStore();
  const { currentRecipe, history, isLoading, error, generateRecipe, clearRecipe } = useRecipeStore();
  const [selectedPref, setSelectedPref] = useState<string>('');
  const { t, i18n } = useTranslation();

  const preferences = [
    { id: 'low-cal', label: t('generator.prefs.low_cal'), value: 'nízkokalorický recept' },
    { id: 'high-protein', label: t('generator.prefs.high_protein'), value: 'recept s vysokým obsahem bílkovin' },
    { id: 'vegetarian', label: t('generator.prefs.vegetarian'), value: 'vegetariánský recept' },
    { id: 'quick', label: t('generator.prefs.quick'), value: 'recept hotový do 20 minut' },
  ];

  const handleGenerate = () => {
    if (items.length === 0) return;
    const ingredientNames = items.map(item => item.name);
    generateRecipe(ingredientNames, selectedPref, i18n.language);
  };

  const selectFromHistory = (recipe: any) => {
    // We can't directly set currentRecipe because it might be a different structure if we changed it,
    // but here it's fine as they share the same structure.
    useRecipeStore.setState({ currentRecipe: recipe });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-pulse">
        <div className="relative mb-8">
          <ChefHat className="w-24 h-24 text-primary opacity-20" />
          <Wand2 className="w-12 h-12 text-secondary absolute -bottom-2 -right-2 animate-bounce" />
        </div>
        <h2 className="text-2xl font-display font-bold mb-2">{t('generator.thinking_title')}</h2>
        <p className="text-base-content/60">{t('generator.thinking_desc')}</p>
        
        <div className="w-full max-w-md mt-8 space-y-4">
          <div className="h-4 bg-base-300 rounded w-3/4 mx-auto"></div>
          <div className="h-4 bg-base-300 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {!currentRecipe ? (
        <div className="space-y-12">
          <div className="text-center py-12 bg-base-100/50 backdrop-blur-sm rounded-3xl shadow-xl border border-base-200">
            <Wand2 className="w-16 h-16 text-primary mx-auto mb-6 opacity-20" />
            <h2 className="text-3xl font-display font-bold mb-4">{t('generator.title')}</h2>
            <p className="text-base-content/70 max-w-md mx-auto mb-8">
              {t('generator.subtitle', { count: items.length })}
            </p>

            <div className="flex flex-col gap-4 mb-8 max-w-md mx-auto px-4">
              <div className="flex items-center gap-2 text-sm font-bold text-base-content/60 uppercase tracking-wider">
                <Filter className="w-4 h-4" />
                <span>{t('generator.preferences_title')}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {preferences.map((pref) => (
                  <button
                    key={pref.id}
                    onClick={() => setSelectedPref(selectedPref === pref.value ? '' : pref.value)}
                    className={`btn btn-sm normal-case font-medium ${
                      selectedPref === pref.value 
                        ? 'btn-primary shadow-md text-white' 
                        : 'btn-outline border-base-300 hover:border-primary/50 text-neutral'
                    }`}
                  >
                    {pref.label}
                  </button>
                ))}
              </div>
            </div>
            
            {error && (
              <div className="alert alert-error max-w-md mx-auto mb-6 gap-2">
                <AlertTriangle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            <button 
              className="btn btn-primary btn-lg gap-2 shadow-lg hover:shadow-primary/20 text-white font-bold"
              onClick={handleGenerate}
              disabled={items.length === 0}
            >
              <Wand2 className="w-5 h-5" />
              {t('generator.generate_btn')}
            </button>
            
            {items.length === 0 && (
              <p className="mt-4 text-sm text-error">{t('generator.empty_error')}</p>
            )}
          </div>

          {/* History Section */}
          {history.length > 0 && (
            <div className="animate-fade-in">
              <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-2 px-2">
                <Clock className="w-5 h-5 text-primary" />
                Nedávno generované
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {history.map((recipe, idx) => (
                  <div 
                    key={idx}
                    onClick={() => selectFromHistory(recipe)}
                    className="bg-white p-4 rounded-2xl border border-base-200 shadow-sm hover:shadow-md hover:border-primary/30 cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div className="flex flex-col gap-1 overflow-hidden">
                      <span className="font-bold text-neutral truncate">{recipe.title}</span>
                      <span className="text-xs opacity-50 flex items-center gap-2">
                        <Clock className="w-3 h-3" /> {recipe.cookingTimeMinutes} min • {recipe.difficulty}
                      </span>
                    </div>
                    <ArrowRight className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 transition-transform" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <button 
              className="btn btn-ghost btn-sm gap-2 text-base-content/60"
              onClick={clearRecipe}
            >
              <ArrowLeft className="w-4 h-4" /> Zpět na generátor
            </button>
            <div className="flex gap-2">
              <h2 className="hidden md:block text-2xl font-display font-bold opacity-50 italic underline decoration-primary underline-offset-8 mr-4">
                {t('generator.your_recipe')}
              </h2>
              <button 
                className="btn btn-primary btn-sm gap-2 text-white shadow-md"
                onClick={handleGenerate}
              >
                <Wand2 className="w-4 h-4" /> {t('generator.try_another')}
              </button>
            </div>
          </div>
          <RecipeCard recipe={currentRecipe} />
        </div>
      )}
    </div>
  );
}

