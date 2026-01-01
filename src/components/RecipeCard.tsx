import { useState, useEffect } from 'react';
import { Clock, BarChart, Flame, CheckCircle2, Bookmark, Share2, Globe } from 'lucide-react';
import { useRecipeStore } from '../stores/useRecipeStore';
import { useSocialStore } from '../stores/useSocialStore';
import { useToastStore } from '../stores/useToastStore';
import { useTranslation } from 'react-i18next';
import RecipeSteps from './RecipeSteps';

interface RecipeCardProps {
  recipe: {
    id?: string; // Add optional ID
    title: string;
    description: string;
    cookingTimeMinutes: number;
    difficulty: string;
    servings: number;
    is_public?: boolean; // Add optional public flag
    macrosPerServing?: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    ingredients: Array<{
      name: string;
      amount: number | string;
      unit?: string;
      originalText?: string;
    }>;
    steps: string[];
  };
  isSaved?: boolean;
}

/**
 * Komponenta pro zobrazení detailu receptu vygenerovaného AI.
 */
export default function RecipeCard({ recipe, isSaved: initialIsSaved = false }: RecipeCardProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [savedId, setSavedId] = useState<string | null>(recipe.id || null);
  const [isPublic, setIsPublic] = useState(recipe.is_public || false);
  const [portions, setPortions] = useState(recipe.servings || 2);
  const [viewMode, setViewMode] = useState<'list' | 'step'>('list');
  const { t } = useTranslation();
  
  const { saveRecipe, deleteRecipe } = useRecipeStore(); 
  const { publishRecipe } = useSocialStore();
  const addToast = useToastStore((state) => state.addToast);

  const baseServings = recipe.servings || 1;
  const ratio = portions / baseServings;

  // Sync state when recipe prop changes (e.g. new generation)
  useEffect(() => {
    setSavedId(recipe.id || null);
    setIsSaved(initialIsSaved);
    setIsPublic(recipe.is_public || false);
    setPortions(recipe.servings || 2);
    setViewMode('list');
  }, [recipe, initialIsSaved]);

  const handleToggleSave = async () => {
    console.log('handleToggleSave clicked. Current state:', { isSaved, savedId, isSaving });
    if (isSaving) return;
    setIsSaving(true);

    try {
      if (isSaved) {
        console.log('Attempting to delete recipe with ID:', savedId);
        if (savedId) {
          await deleteRecipe(savedId);
          setIsSaved(false);
          setSavedId(null);
          addToast(t('common.success'), 'info'); 
          console.log('Recipe deleted successfully');
        } else {
          console.error('Cannot delete: No savedId available');
        }
      } else {
        console.log('Attempting to save recipe:', recipe);
        const savedData = await saveRecipe(recipe);
        console.log('Recipe saved successfully. Returned data:', savedData);
        if (savedData) {
          setSavedId(savedData.id);
          setIsSaved(true);
          addToast(t('common.success'), 'success');
        }
      }
    } catch (error) {
      console.error('Chyba při ukládání/mazání:', error);
      addToast(t('common.error'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!savedId) {
      addToast('Pro sdílení musíte recept nejprve uložit', 'warning');
      return;
    }
    
    try {
      await publishRecipe(savedId, !isPublic);
      setIsPublic(!isPublic);
      addToast(!isPublic ? 'Recept byl zveřejněn' : 'Recept je nyní soukromý', 'success');
    } catch (error) {
      addToast('Nepodařilo se změnit viditelnost', 'error');
    }
  };

  return (
    <div className="card bg-base-100 shadow-2xl border border-base-200 overflow-hidden animate-slide-up">
      <div className="bg-primary p-8 text-primary-content text-center relative">
        {isPublic && (
          <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <Globe className="w-3 h-3" /> Public
          </div>
        )}
        <h2 className="card-title text-4xl font-display font-bold mb-4 justify-center">{recipe.title}</h2>
        <p className="opacity-90 italic font-light text-lg max-w-2xl mx-auto">{recipe.description}</p>
      </div>
      
      <div className="card-body p-6 md:p-8 bg-base-100 text-base-content">
        {/* Metadata row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-base-200 rounded-full text-sm font-medium">
              <Clock className="w-4 h-4 text-primary" />
              {recipe.cookingTimeMinutes} {t('recipe.cooking_time')}
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-base-200 rounded-full text-sm font-medium text-base-content/80">
              <BarChart className="w-4 h-4 text-secondary" />
              {recipe.difficulty}
            </div>
            
            {/* Portions Selector */}
            <div className="flex items-center gap-2 px-2 py-1 bg-primary/10 rounded-full border border-primary/20">
              <button 
                className="btn btn-ghost btn-xs btn-circle text-primary"
                onClick={() => setPortions(Math.max(1, portions - 1))}
              >
                -
              </button>
              <span className="text-sm font-bold min-w-[60px] text-center text-base-content">
                {portions} {t('recipe.portions')}
              </span>
              <button 
                className="btn btn-ghost btn-xs btn-circle text-primary"
                onClick={() => setPortions(portions + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="join bg-base-200 p-1 rounded-xl">
            <button 
              className={`join-item btn btn-sm ${viewMode === 'list' ? 'btn-primary text-primary-content' : 'btn-ghost'}`}
              onClick={() => setViewMode('list')}
            >
              Seznam
            </button>
            <button 
              className={`join-item btn btn-sm ${viewMode === 'step' ? 'btn-primary text-primary-content' : 'btn-ghost'}`}
              onClick={() => setViewMode('step')}
            >
              Krok za krokem
            </button>
          </div>
        </div>

        {/* Macros - More Prominent */}
        {recipe.macrosPerServing && (
          <div className="mb-10">
            <h4 className="text-sm font-bold text-base-content/40 uppercase tracking-widest mb-4 text-center">
              Nutriční hodnoty na porci
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-primary/5 border border-primary/10 p-4 rounded-2xl flex flex-col items-center justify-center transition-all hover:bg-primary/10">
                <Flame className="w-5 h-5 text-primary mb-1" />
                <div className="text-2xl font-display font-black text-primary">
                  {Math.round(recipe.macrosPerServing.calories)}
                </div>
                <div className="text-[10px] font-bold opacity-50 uppercase">{t('recipe.macros.calories')}</div>
              </div>
              <div className="bg-secondary/5 border border-secondary/10 p-4 rounded-2xl flex flex-col items-center justify-center transition-all hover:bg-secondary/10">
                <div className="text-2xl font-display font-black text-secondary">
                  {Math.round(recipe.macrosPerServing.protein)}g
                </div>
                <div className="text-[10px] font-bold opacity-50 uppercase">{t('recipe.macros.protein')}</div>
              </div>
              <div className="bg-accent/5 border border-accent/10 p-4 rounded-2xl flex flex-col items-center justify-center transition-all hover:bg-accent/10">
                <div className="text-2xl font-display font-black text-accent">
                  {Math.round(recipe.macrosPerServing.carbs)}g
                </div>
                <div className="text-[10px] font-bold opacity-50 uppercase">{t('recipe.macros.carbs')}</div>
              </div>
              <div className="bg-neutral/5 border border-neutral/10 p-4 rounded-2xl flex flex-col items-center justify-center transition-all hover:bg-neutral/10">
                <div className="text-2xl font-display font-black text-base-content">
                  {Math.round(recipe.macrosPerServing.fat)}g
                </div>
                <div className="text-[10px] font-bold opacity-50 uppercase">{t('recipe.macros.fat')}</div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'list' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Ingredients */}
            <div>
              <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-secondary text-secondary-content flex items-center justify-center text-lg font-sans shadow-lg shadow-secondary/20">1</span>
                {t('recipe.ingredients')}
              </h3>
              <ul className="space-y-3">
                {recipe.ingredients.map((ing, idx) => {
                  const numericAmount = parseFloat(String(ing.amount).replace(',', '.'));
                  const isNumber = !isNaN(numericAmount);
                  
                  const calculatedAmount = isNumber
                    ? (numericAmount * ratio).toFixed(ing.unit === 'ks' || ing.unit === 'g' ? 0 : 1).replace('.0', '')
                    : ing.amount;

                  return (
                    <li key={idx} className="flex justify-between items-center p-3 rounded-xl bg-base-200/50 hover:bg-base-200 transition-colors border border-transparent hover:border-base-300">
                      <span className="font-medium text-base-content/80">{ing.name}</span>
                      <span className="badge badge-ghost font-bold py-3 bg-base-100 border-base-200 text-primary shadow-sm">
                        {calculatedAmount} {ing.unit}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Steps List */}
            <div>
              <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-accent text-accent-content flex items-center justify-center text-lg font-sans shadow-lg shadow-accent/20">2</span>
                {t('recipe.steps')}
              </h3>
              <div className="space-y-6">
                {recipe.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-4 group">
                    <div className="flex-none">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center font-sans group-hover:bg-primary group-hover:text-white transition-all">
                        {idx + 1}
                      </div>
                    </div>
                    <p className="text-base-content/80 leading-relaxed font-light pt-0.5">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               {/* Ingredients sidebar for Step Mode */}
               <div className="lg:col-span-1">
                  <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2 text-secondary">
                    <span className="w-6 h-6 rounded bg-secondary/10 flex items-center justify-center text-xs">1</span>
                    {t('recipe.ingredients')}
                  </h3>
                  <ul className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                    {recipe.ingredients.map((ing, idx) => {
                      const numericAmount = parseFloat(String(ing.amount).replace(',', '.'));
                      const isNumber = !isNaN(numericAmount);
                      const calculatedAmount = isNumber ? (numericAmount * ratio).toFixed(ing.unit === 'ks' || ing.unit === 'g' ? 0 : 1).replace('.0', '') : ing.amount;
                      return (
                        <li key={idx} className="text-sm flex justify-between p-2 rounded-lg bg-base-200">
                          <span className="opacity-80 text-base-content">{ing.name}</span>
                          <span className="font-bold text-base-content">{calculatedAmount} {ing.unit}</span>
                        </li>
                      );
                    })}
                  </ul>
               </div>
               
               {/* Step-by-step slider */}
               <div className="lg:col-span-2 min-h-[400px]">
                  <RecipeSteps steps={recipe.steps} />
               </div>
             </div>
          </div>
        )}

        <div className="card-actions justify-center mt-12 pt-8 border-t border-base-200 gap-4">
          <button 
            className={`btn btn-lg gap-3 font-bold px-8 shadow-lg transition-all hover:scale-105 ${isSaved ? 'btn-success text-white' : 'btn-primary text-primary-content'}`}
            onClick={handleToggleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : isSaved ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Bookmark className="w-5 h-5" />
            )}
            {isSaved ? t('recipe.saved_btn') : t('recipe.save_btn')}
          </button>

          {isSaved && (
            <button 
              className={`btn btn-lg btn-outline gap-3 ${isPublic ? 'btn-secondary text-secondary-content' : 'text-base-content border-base-content/20'}`}
              onClick={handlePublish}
            >
              <Share2 className="w-5 h-5" />
              {isPublic ? 'Veřejné' : 'Zveřejnit'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
