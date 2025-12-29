import PantryInput from './PantryInput';
import PantryList from './PantryList';
import { useTranslation } from 'react-i18next';

/**
 * Hlavní kontejner pro správu spíže.
 */
export default function PantryManager() {
  const { t } = useTranslation();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-primary mb-2">{t('pantry.title')}</h2>
        <p className="text-base-content/70">
          {t('pantry.subtitle')}
        </p>
      </div>

      <div className="bg-base-100/50 backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-lg border border-base-200">
        <PantryInput />
        <div className="divider opacity-50 font-display text-neutral">{t('pantry.my_items')}</div>
        <PantryList />
      </div>
    </div>
  );
}
