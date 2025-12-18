import React, { useState } from 'react';
import { Sparkles, ArrowRight, Users } from 'lucide-react';
import { Product } from '../types';

interface AIBudgetAssistantProps {
  products: Product[];
  currentTotal: number;
  onAddProduct: (product: Product) => void;
}

const AIBudgetAssistant: React.FC<AIBudgetAssistantProps> = ({ products, currentTotal, onAddProduct }) => {
  const [totalBudget, setTotalBudget] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [message, setMessage] = useState<string>('');
  const [calculatedUnitBudget, setCalculatedUnitBudget] = useState<number>(0);

  const analyze = () => {
    const budgetVal = parseInt(totalBudget);
    const qtyVal = parseInt(quantity);

    if (isNaN(budgetVal) || budgetVal <= 0) {
        setMessage('Ingresa un presupuesto total válido.');
        setSuggestions([]);
        return;
    }
    if (isNaN(qtyVal) || qtyVal <= 0) {
        setMessage('Ingresa la cantidad de personas/regalos.');
        setSuggestions([]);
        return;
    }

    const unitBudget = Math.floor(budgetVal / qtyVal);
    setCalculatedUnitBudget(unitBudget);

    const affordable = products
        .filter(p => p.price <= unitBudget && !p.isCustomBuilder)
        .sort((a, b) => b.price - a.price)
        .slice(0, 3);
    
    if (affordable.length > 0) {
        setMessage(`Para ${qtyVal} personas, tienes $${unitBudget.toLocaleString('es-CO')} por regalo. Te sugerimos:`);
        setSuggestions(affordable);
    } else {
        setMessage(`Para ${qtyVal} personas, tienes $${unitBudget.toLocaleString('es-CO')} por regalo. No tenemos opciones por debajo de ese precio.`);
        setSuggestions([]);
    }
  };

  const handleAddSuggestion = (p: Product) => {
      onAddProduct(p);
  };

  return (
    <div className="bg-white p-6 rounded-sm border border-[#8B7366]/20 mb-12 shadow-sm no-print">
        <div className="flex items-center gap-2 mb-4">
            <Sparkles className="text-[#8B7366]" size={20} />
            <h3 className="font-display text-xl text-[#5A463B]">Asistente de Presupuesto</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input 
                type="number" 
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                placeholder="Presupuesto Total ($)"
                className="p-3 border border-gray-300 rounded-sm focus:outline-none focus:border-[#8B7366] text-sm w-full font-body"
            />
            <div className="relative">
                <input 
                    type="number" 
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Cantidad Personas"
                    className="p-3 pl-10 border border-gray-300 rounded-sm focus:outline-none focus:border-[#8B7366] text-sm w-full font-body"
                />
                <Users size={16} className="absolute left-3 top-3.5 text-gray-400"/>
            </div>
            <button 
                onClick={analyze}
                className="bg-[#8B7366] text-white px-6 py-3 rounded-sm font-bold text-sm uppercase tracking-wider hover:bg-[#7A6356] transition"
            >
                Calcular
            </button>
        </div>

        {message && (
            <div className="text-sm text-[#5A463B] bg-[#F5F2EC] p-4 rounded-sm animate-fade-in border-l-4 border-[#8B7366]">
                <p className="mb-3 font-medium">{message}</p>
                {suggestions.length > 0 && (
                    <div className="space-y-2">
                        {suggestions.map(p => (
                            <div key={p.id} className="flex items-center justify-between bg-white p-3 rounded-sm border border-gray-200 shadow-sm">
                                <div>
                                    <span className="font-bold text-sm text-[#5A463B] block font-display">{p.name}</span>
                                    <span className="text-xs text-gray-500">Sobrarían: ${(calculatedUnitBudget - p.price).toLocaleString('es-CO')} /ud</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-bold text-[#8B7366]">${p.price.toLocaleString('es-CO')}</span>
                                    <button 
                                        onClick={() => handleAddSuggestion(p)}
                                        className="p-2 bg-[#F5F2EC] text-[#5A463B] rounded-full hover:bg-[#E0D8D0] transition-colors"
                                        title="Agregar al carrito"
                                    >
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
    </div>
  );
};

export default AIBudgetAssistant;