import { useEffect, useState, useMemo } from 'react';
import { Heart, User, Clock, Utensils, ChevronRight, Search, Filter, X } from 'lucide-react';
import { useSocialStore } from '../stores/useSocialStore';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

/**
 * Komponenta pro zobrazení veřejných receptů od komunity s vyhledáváním a filtry.
 */
export default function CommunityFeed() {
  const { publicRecipes, isLoading, fetchPublicRecipes, subscribeToPublicRecipes, toggleLike } = useSocialStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  useEffect(() => {
    fetchPublicRecipes();
    const unsubscribe = subscribeToPublicRecipes();
    return () => unsubscribe();
  }, [fetchPublicRecipes, subscribeToPublicRecipes]);

  const filteredRecipes = useMemo(() => {
    return publicRecipes.filter(recipe => {
      const matchesSearch = recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           recipe.content.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDifficulty = selectedDifficulty === 'All' || recipe.content.difficulty === selectedDifficulty;
      
      return matchesSearch && matchesDifficulty;
    });
  }, [publicRecipes, searchQuery, selectedDifficulty]);

  if (isLoading && publicRecipes.length === 0) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-5xl font-display font-bold text-base-content mb-4">
          {t('community.title')}
        </h2>
        <p className="text-base-content/60 text-lg font-light max-w-2xl mx-auto italic">
          "{t('community.subtitle')}"
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-12 bg-base-200/50 p-4 rounded-[2rem] border border-base-200 backdrop-blur-sm relative z-[50]">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-base-content/30" />
          <input 
            type="text"
            placeholder="Hledat v receptech..."
            className="input input-bordered w-full h-14 pl-12 rounded-2xl bg-base-100 shadow-sm focus:input-primary border-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 btn btn-ghost btn-circle btn-xs"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="flex gap-2">
          <div className="dropdown dropdown-end z-[50]">
            <label tabIndex={0} className="btn h-14 px-6 rounded-2xl bg-base-100 border-none shadow-sm hover:bg-base-200 group">
              <Filter className="w-4 h-4 mr-2 text-primary" />
              <span className="font-bold">{selectedDifficulty === 'All' ? 'Obtížnost' : selectedDifficulty}</span>
            </label>
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow-xl bg-base-100 rounded-2xl w-52 mt-2 border border-base-200">
              <li><a onClick={() => setSelectedDifficulty('All')} className={selectedDifficulty === 'All' ? 'active' : ''}>Všechny úrovně</a></li>
              <li><a onClick={() => setSelectedDifficulty('Easy')} className={selectedDifficulty === 'Easy' ? 'active' : ''}>Easy</a></li>
              <li><a onClick={() => setSelectedDifficulty('Medium')} className={selectedDifficulty === 'Medium' ? 'active' : ''}>Medium</a></li>
              <li><a onClick={() => setSelectedDifficulty('Hard')} className={selectedDifficulty === 'Hard' ? 'active' : ''}>Hard</a></li>
            </ul>
          </div>
        </div>
      </div>

      {filteredRecipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-base-100/50 backdrop-blur-sm rounded-[3rem] border border-base-200 shadow-xl text-center px-4">
          <div className="w-24 h-24 bg-base-200 rounded-full flex items-center justify-center mb-8">
             <Search className="w-12 h-12 text-base-content/20" />
          </div>
          <h3 className="text-2xl font-display font-bold text-base-content mb-2">Žádné recepty nenalezeny</h3>
          <p className="text-base-content/50 max-w-xs mb-8">Zkuste upravit vyhledávání nebo změnit filtr obtížnosti.</p>
          <button 
            className="btn btn-ghost"
            onClick={() => {setSearchQuery(''); setSelectedDifficulty('All');}}
          >
            Zrušit všechny filtry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRecipes.map((recipe: any, idx) => {
             const gradients = [
              'from-pink-400 to-rose-500',
              'from-violet-400 to-purple-500', 
              'from-cyan-400 to-blue-500',
              'from-emerald-400 to-teal-500'
            ];
            const bgGradient = gradients[idx % gradients.length];

            return (
              <div 
                key={recipe.id} 
                className="group bg-base-100 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-base-200 cursor-pointer"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              >
                {/* Visual Header */}
                <div className={`h-40 bg-gradient-to-br ${bgGradient} relative p-6 flex flex-col justify-between overflow-hidden`}>
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-40 transition-opacity">
                    <Utensils className="w-32 h-32 text-white" />
                  </div>
                  
                  <div className="flex justify-between items-start relative z-10">
                    <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/20">
                      <User className="w-3 h-3" />
                      {recipe.profiles?.username || 'Gurmán'}
                    </div>
                    <div className="badge badge-ghost bg-white/20 backdrop-blur-md border-none text-white font-bold text-[10px]">
                      {recipe.content.difficulty}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 relative z-10">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-white/90">
                      <Clock className="w-3 h-3" />
                      {recipe.content.cookingTimeMinutes}m
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <h3 className="text-xl font-display font-bold text-base-content mb-3 line-clamp-2 leading-tight group-hover:text-primary transition-colors min-h-[3rem]">
                    {recipe.title}
                  </h3>
                  
                  <p className="text-sm text-base-content/50 line-clamp-3 mb-8 font-light leading-relaxed">
                    {recipe.content.description}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-base-200">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(recipe.id);
                      }}
                      className="btn btn-ghost btn-sm px-4 gap-2 hover:bg-pink-50 hover:text-pink-500 rounded-full transition-all group/like"
                    >
                      <Heart className={`w-5 h-5 transition-transform group-active/like:scale-150 ${recipe.likes_count > 0 ? 'fill-pink-500 text-pink-500' : 'text-base-content/30'}`} />
                      <span className={`text-sm font-black ${recipe.likes_count > 0 ? 'text-pink-500' : 'text-base-content/40'}`}>
                        {recipe.likes_count || 0}
                      </span>
                    </button>
                    
                    <span className="text-primary font-bold text-xs flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                      Zobrazit recept <ChevronRight className="w-4 h-4" />
                    </span>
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