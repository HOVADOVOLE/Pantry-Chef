import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'cs' ? 'en' : 'cs';
    i18n.changeLanguage(newLang);
  };

  return (
    <button 
      onClick={toggleLanguage}
      className="btn btn-ghost btn-sm font-sans font-bold opacity-70 hover:opacity-100"
    >
      {i18n.language === 'cs' ? 'EN' : 'CZ'}
    </button>
  );
}
