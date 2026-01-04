import { Home, ChefHat, ShoppingBasket, Book } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { path: '/', icon: Home, label: 'Domů' },
    { path: '/pantry', icon: ShoppingBasket, label: 'Spíž' },
    { path: '/recipes', icon: ChefHat, label: 'Uvařit' },
    { path: '/saved', icon: Book, label: 'Kuchařka' },
  ];

  return (
    <div className="btm-nav md:hidden bg-base-100/90 backdrop-blur-lg border-t border-base-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 pb-safe">
      {navItems.map((item) => {
        const isActive = currentPath === item.path;
        return (
          <button
            key={item.path}
            className={`${isActive ? 'active text-secondary' : 'text-base-content/60'} transition-all duration-300`}
            onClick={() => navigate(item.path)}
          >
            <item.icon className={`w-6 h-6 ${isActive ? 'mb-1 scale-110' : ''} transition-transform`} />
            <span className={`text-xs font-medium ${isActive ? 'opacity-100' : 'opacity-0 hidden'}`}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
