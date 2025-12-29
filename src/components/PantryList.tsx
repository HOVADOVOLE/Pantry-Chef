import { ShoppingBasket, Plus, Minus, Trash2 } from 'lucide-react';
import { usePantryStore } from '../stores/usePantryStore';
import { useTranslation } from 'react-i18next';
import { pantryCategories } from './PantryInput';

/**
 * Komponenta zobrazující seznam surovin seskupený podle kategorií.
 */
export default function PantryList() {
  const { items, isLoading, deleteItem, updateItem } = usePantryStore();
  const { t } = useTranslation();

  if (isLoading && items.length === 0) {
    return (
      <div className="flex justify-center py-8">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-base-content/50">
        <ShoppingBasket className="w-16 h-16 mb-4 opacity-20" />
        <p className="text-lg font-medium">{t('pantry.empty_title')}</p>
        <p className="text-sm">{t('pantry.empty_desc')}</p>
      </div>
    );
  }

  // Seskupení položek podle kategorií
  const groupedItems = pantryCategories.map(cat => ({
    ...cat,
    items: items.filter(item => (item.category === cat.id) || (!item.category && cat.id === 'ostatni'))
  })).filter(group => group.items.length > 0);

  // Přidání kategorie pro položky, které neodpovídají žádné definované (pokud by takové byly)
  const otherItems = items.filter(item => 
    !pantryCategories.find(cat => cat.id === item.category) && item.category !== 'ostatni'
  );
  
  if (otherItems.length > 0) {
    const ostatniGroup = groupedItems.find(g => g.id === 'ostatni');
    if (ostatniGroup) {
      ostatniGroup.items.push(...otherItems);
    } else {
      groupedItems.push({
        id: 'ostatni',
        label: 'Ostatní',
        icon: '📦',
        items: otherItems
      });
    }
  }

  const handleUpdateQuantity = (id: string, currentQty: string | null | undefined, delta: number) => {
    // Jednoduchý parser pro číselné množství
    const num = parseFloat(currentQty || '0');
    if (isNaN(num) && delta !== 0) return; // Pokud to není číslo, nemůžeme přičítat
    
    const newQty = Math.max(0, num + delta);
    updateItem(id, { quantity: newQty.toString() });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {groupedItems.map((group) => (
        <div key={group.id} className="animate-fade-in">
          <div className="flex items-center gap-2 mb-4 px-2">
            <span className="text-2xl">{group.icon}</span>
            <h3 className="text-lg font-display font-bold text-base-content/80 uppercase tracking-wider">
              {group.label}
            </h3>
            <div className="h-px flex-grow bg-base-300 ml-4 opacity-50"></div>
            <span className="badge badge-ghost badge-sm opacity-50">{group.items.length}</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {group.items.map((item) => (
              <div 
                key={item.id} 
                className="flex items-center justify-between p-4 bg-base-100 rounded-2xl border border-base-200 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex flex-col">
                  <span className="font-bold text-base-content">{item.name}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-medium opacity-50">Množství:</span>
                    <div className="flex items-center gap-1 bg-base-200 rounded-lg px-1">
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                        className="btn btn-ghost btn-xs btn-square h-6 w-6"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input 
                        type="text" 
                        className="w-12 bg-transparent text-center text-xs font-bold focus:outline-none"
                        value={item.quantity || '0'}
                        onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                      />
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                        className="btn btn-ghost btn-xs btn-square h-6 w-6"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <select 
                      className="select select-ghost select-xs focus:bg-transparent h-6 min-h-0 px-1 font-bold opacity-60"
                      value={item.unit || 'ks'}
                      onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                    >
                      <option value="ks">ks</option>
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                      <option value="ml">ml</option>
                      <option value="l">l</option>
                      <option value="balení">bal.</option>
                    </select>
                  </div>
                </div>

                <button 
                  onClick={() => deleteItem(item.id)}
                  className="btn btn-ghost btn-sm btn-square text-base-content/20 hover:text-error hover:bg-error/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Odebrat surovinu"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
