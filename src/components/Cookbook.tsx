import { useEffect } from 'react';
import { Book, Trash2, ChevronRight, UtensilsCrossed, Clock } from 'lucide-react';
import { useRecipeStore } from '../stores/useRecipeStore';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

/**
 * Komponenta pro zobrazení uložených receptů (Kuchařka).
 */
export default function Cookbook() {
  const { savedRecipes, isLoading, fetchSavedRecipes, deleteRecipe } = useRecipeStore();
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchSavedRecipes();
  }, [fetchSavedRecipes]);

  if (isLoading && savedRecipes.length === 0) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-12">
        <div>
          <h2 className="text-4xl font-display font-bold text-neutral mb-2">{t('cookbook.title')}</h2>
          <p className="text-base-content/60 text-lg font-light max-w-lg">{t('cookbook.subtitle')}</p>
        </div>
        <div className="stats shadow-sm bg-base-200/50 border border-base-200">
          <div className="stat py-2 px-4">
            <div className="stat-title text-[10px] uppercase font-bold tracking-widest">{t('cookbook.total_count') || 'Receptů'}</div>
            <div className="stat-value text-2xl text-primary">{savedRecipes.length}</div>
          </div>
        </div>
      </div>

      {savedRecipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-base-100/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-base-300">
          <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-8">
            <Book className="w-12 h-12 text-primary/30" />
          </div>
          <h3 className="text-2xl font-display font-bold text-neutral/50 mb-2">{t('cookbook.empty_title')}</h3>
          <p className="text-base-content/40 max-w-xs text-center mb-8">{t('cookbook.empty_desc')}</p>
          <button 
             onClick={() => navigate('/recipes')}
             className="btn btn-primary text-white font-bold px-8 rounded-xl shadow-lg hover:shadow-primary/20"
          >
             {t('generator.generate_btn')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {savedRecipes.map((recipe, idx) => {
            const gradients = [
              'from-emerald-400 to-teal-500',
              'from-orange-400 to-rose-500', 
              'from-blue-400 to-indigo-500',
              'from-amber-400 to-orange-500'
            ];
            const bgGradient = gradients[idx % gradients.length];

            return (
              <div 
                key={recipe.id} 
                onClick={() => navigate(`/recipe/${recipe.id}`)}
                className="group relative bg-base-100 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 cursor-pointer border border-base-200"
              >
                {/* Visual Header */}
                <div className={`h-32 bg-gradient-to-br ${bgGradient} relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
                    <UtensilsCrossed className="w-20 h-20 text-white" />
                  </div>
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    <div className="badge badge-ghost bg-white/20 backdrop-blur-md border-none text-white font-bold text-[10px] uppercase tracking-wider">
                      {recipe.content.difficulty}
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-display font-bold text-base-content line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                      {recipe.title}
                    </h3>
                  </div>

                  <p className="text-sm text-base-content/60 line-clamp-2 mb-6 font-light leading-relaxed">
                    {recipe.content.description}
                  </p>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-base-200">
                    <div className="flex items-center gap-3">
                       <div className="flex items-center gap-1 text-[11px] font-bold text-base-content/40">
                         <Clock className="w-3 h-3" />
                         {recipe.content.cookingTimeMinutes}m
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if(confirm('Opravdu smazat?')) deleteRecipe(recipe.id);
                        }}
                        className="btn btn-ghost btn-xs btn-square text-error hover:bg-error/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="text-primary font-bold text-xs flex items-center gap-1 ml-2">
                        {t('cookbook.open_btn')} <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

