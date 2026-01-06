import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePantryStore } from "../stores/usePantryStore";
import { useEffect } from "react";

/**
 * Dashboard stránka s přehledem funkcí.
 */
export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const fetchPantryItems = usePantryStore((state) => state.fetchItems);

  useEffect(() => {
    fetchPantryItems();
  }, [fetchPantryItems]);

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center mb-12 py-8">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-base-content mb-4">
          {t('dashboard.welcome')} <span className="text-primary italic">PantryChef</span>
        </h1>
        <p className="text-lg text-base-content/70 font-light max-w-2xl mx-auto leading-relaxed">
          {t('dashboard.subtitle')}
        </p>
      </div>
      
      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Action: COOK (Takes 2 columns on desktop) */}
        <div 
          onClick={() => navigate("/recipes")}
          className="md:col-span-2 bg-primary text-primary-content rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:scale-[1.01] transition-all cursor-pointer relative overflow-hidden group border border-primary/20"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2 opacity-90">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
                <span className="text-sm font-bold tracking-wider uppercase">AI Chef</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">{t('dashboard.card_cook_title')}</h2>
              <p className="text-primary-content/90 max-w-sm text-lg mb-6 leading-relaxed">
                {t('dashboard.card_cook_desc')}
              </p>
              <button className="btn bg-white text-primary border-none hover:bg-white/90 shadow-sm font-bold px-6 rounded-xl">
                {t('generator.generate_btn')} →
              </button>
            </div>
            <div className="text-9xl opacity-20 rotate-12 group-hover:rotate-6 transition-transform origin-bottom-right">
              🥘
            </div>
          </div>
        </div>

        {/* Pantry Card */}
        <div 
          onClick={() => navigate("/pantry")}
          className="bg-base-100 rounded-3xl p-8 shadow-lg hover:shadow-xl hover:border-primary/30 border border-base-200 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center mb-4 group-hover:bg-secondary group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/></svg>
            </div>
            <h3 className="text-xl font-bold text-base-content mb-2">{t('dashboard.card_pantry_title')}</h3>
            <p className="text-base-content/60 text-sm">{t('dashboard.card_pantry_desc')}</p>
          </div>
          <div className="mt-6 flex justify-end">
            <span className="text-secondary text-sm font-bold group-hover:translate-x-1 transition-transform">Spravovat →</span>
          </div>
        </div>

        {/* Cookbook Card */}
        <div 
          onClick={() => navigate("/cookbook")}
          className="bg-base-100 rounded-3xl p-8 shadow-lg hover:shadow-xl hover:border-accent/30 border border-base-200 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-4 group-hover:bg-accent group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
            </div>
            <h3 className="text-xl font-bold text-base-content mb-2">{t('dashboard.card_cookbook_title')}</h3>
            <p className="text-base-content/60 text-sm">{t('dashboard.card_cookbook_desc')}</p>
          </div>
          <div className="mt-6 flex justify-between items-center">
             <span className="badge badge-ghost font-bold text-xs">{t('dashboard.total_count')}</span>
             <span className="text-accent text-sm font-bold group-hover:translate-x-1 transition-transform">Otevřít →</span>
          </div>
        </div>

        {/* Inspiration Card (Wide on mobile, small on desktop) */}
        <div 
          onClick={() => navigate("/inspiration")}
          className="md:col-span-2 bg-gradient-to-r from-pink-500/5 to-purple-500/5 rounded-3xl p-8 shadow-lg hover:shadow-xl border border-pink-500/10 transition-all cursor-pointer group flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="badge badge-sm bg-pink-500 text-white border-none font-bold shadow-sm">KOMUNITNÍ</span>
            </div>
            <h3 className="text-2xl font-display font-bold text-base-content mb-2">{t('dashboard.card_community_title')}</h3>
            <p className="text-base-content/60">{t('dashboard.card_community_desc')}</p>
          </div>
          <div className="w-16 h-16 bg-base-100 text-pink-500 rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition-transform border border-pink-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </div>
        </div>

      </div>
    </div>
  );
}