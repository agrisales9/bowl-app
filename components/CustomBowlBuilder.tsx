import React, { useState, useMemo } from 'react';
import { X, Plus, Minus, Check, ShoppingBag, Package } from 'lucide-react';
import { RawMaterial, Product } from '../types';
import { RAW_MATERIALS } from '../constants';

interface CustomBowlBuilderProps {
  onClose: () => void;
  onAdd: (product: Product) => void;
}

const CustomBowlBuilder: React.FC<CustomBowlBuilderProps> = ({ onClose, onAdd }) => {
  const [selectedItems, setSelectedItems] = useState<{ [id: string]: number }>({});

  const categories = useMemo(() => {
      const cats = Array.from(new Set(RAW_MATERIALS.map(m => m.category)));
      return cats;
  }, []);

  const handleUpdate = (id: string, delta: number) => {
      setSelectedItems(prev => {
          const current = prev[id] || 0;
          const next = Math.max(0, current + delta);
          if (next === 0) {
              const { [id]: _, ...rest } = prev;
              return rest;
          }
          return { ...prev, [id]: next };
      });
  };

  const totalPrice = RAW_MATERIALS.reduce((acc: number, item) => {
      return acc + (item.price * (selectedItems[item.id] || 0));
  }, 0);

  const itemCount = Object.values(selectedItems).reduce((a, b) => a + b, 0);

  const handleFinish = () => {
      if (itemCount === 0) return;

      const includesList = RAW_MATERIALS
        .filter(item => selectedItems[item.id])
        .map(item => {
            const qty = selectedItems[item.id];
            return qty > 1 ? `${item.name} (x${qty})` : item.name;
        })
        .join(', ');

      const customProduct: Product = {
          id: Date.now(),
          name: "Bowl Personalizado",
          category: "Personalizado",
          price: totalPrice,
          includes: includesList,
          minOrder: 1,
          image: "https://placehold.co/400x400/8B7355/FFFFFF?text=MI+BOWL",
          active: true
      };

      onAdd(customProduct);
      onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in no-print">
      <div className="bg-white rounded-sm w-full max-w-4xl h-[90vh] overflow-hidden shadow-2xl flex flex-col font-body">
        
        {/* Header */}
        <div className="bg-[#8B7366] text-white p-4 flex justify-between items-center shrink-0">
            <div>
                <h2 className="text-xl font-display tracking-wide flex items-center gap-2"><Package/> Arma tu Bowl</h2>
                <p className="text-xs opacity-80">Selecciona los ingredientes para tu regalo perfecto</p>
            </div>
            <button onClick={onClose} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition"><X size={20}/></button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
            
            {/* Catalog */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F5F2EC]">
                {categories.map(cat => (
                    <div key={cat} className="mb-8">
                        <h3 className="font-bold text-lg text-[#5A463B] mb-4 border-b border-gray-300 pb-1">{cat}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {RAW_MATERIALS.filter(r => r.category === cat).map(item => {
                                const qty = selectedItems[item.id] || 0;
                                return (
                                    <div key={item.id} className={`bg-white p-4 rounded-sm shadow-sm border transition-all ${qty > 0 ? 'border-[#8B7366] ring-1 ring-[#8B7366]' : 'border-gray-200'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-medium text-[#5A463B] leading-tight text-sm">{item.name}</h4>
                                            {qty > 0 && <span className="bg-[#8B7366] text-white text-xs font-bold px-2 py-0.5 rounded-full">{qty}</span>}
                                        </div>
                                        <div className="text-[#8B7366] font-bold mb-3 text-sm">${item.price.toLocaleString('es-CO')}</div>
                                        
                                        <div className="flex items-center justify-between bg-gray-50 rounded-sm p-1">
                                            <button 
                                                onClick={() => handleUpdate(item.id, -1)}
                                                disabled={qty === 0}
                                                className="w-8 h-8 flex items-center justify-center bg-white rounded-sm shadow-sm text-gray-600 disabled:opacity-50 hover:text-red-500"
                                            >
                                                <Minus size={16}/>
                                            </button>
                                            <span className="font-bold text-sm w-6 text-center">{qty}</span>
                                            <button 
                                                onClick={() => handleUpdate(item.id, 1)}
                                                className="w-8 h-8 flex items-center justify-center bg-[#8B7366] text-white rounded-sm shadow-sm hover:bg-[#7A6356]"
                                            >
                                                <Plus size={16}/>
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Summary Sidebar */}
            <div className="w-full md:w-80 bg-white border-l border-gray-200 p-6 flex flex-col shrink-0 shadow-xl z-10">
                <h3 className="font-bold text-[#5A463B] mb-4 flex items-center gap-2"><ShoppingBag size={18}/> Tu Selección</h3>
                
                <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                    {itemCount === 0 ? (
                        <div className="text-center text-gray-400 py-10">
                            <p className="text-sm">Agrega productos del menú para comenzar.</p>
                        </div>
                    ) : (
                        Object.keys(selectedItems).map(id => {
                            const item = RAW_MATERIALS.find(r => r.id === id)!;
                            return (
                                <div key={id} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                                    <div>
                                        <div className="font-medium text-gray-800">{item.name}</div>
                                        <div className="text-xs text-gray-500">x{selectedItems[id]}</div>
                                    </div>
                                    <div className="font-bold text-gray-700">${(item.price * selectedItems[id]).toLocaleString('es-CO')}</div>
                                </div>
                            )
                        })
                    )}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2">
                    <div className="flex justify-between items-center text-lg font-bold text-[#8B7366]">
                        <span>Total</span>
                        <span>${totalPrice.toLocaleString('es-CO')}</span>
                    </div>
                    <button 
                        onClick={handleFinish}
                        disabled={itemCount === 0}
                        className="w-full bg-[#8B7366] text-white py-3 rounded-sm font-bold hover:bg-[#7A6356] transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                    >
                        <Check size={18}/> Terminar
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CustomBowlBuilder;