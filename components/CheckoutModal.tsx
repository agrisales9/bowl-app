import React, { useState } from 'react';
import { X, Check, MessageCircle, ArrowLeft, ChevronRight, Lock } from 'lucide-react';
import { CartItem, AdminConfig, Order } from '../types';
import { PLACEHOLDER_IMAGE } from '../constants';

interface CheckoutModalProps {
  cart: CartItem[];
  subtotal: number;
  tax: number;
  config: AdminConfig;
  onClose: () => void;
  onConfirm: (clientData: any) => Order;
  onClearCart: () => void;
}

const SHIPPING_OPTIONS = [
    { id: 'store', name: 'Recoger en Tienda / Por acordar', price: 0 },
    { id: 'med1', name: 'Medellín Zona 1', price: 15000 },
    { id: 'med2', name: 'Medellín Zona 2', price: 25000 },
    { id: 'national', name: 'Resto del País', price: 0, disclaimer: true, label: 'Dependiendo del pedido' }
];

const CheckoutModal: React.FC<CheckoutModalProps> = ({ cart, subtotal, tax, config, onClose, onConfirm, onClearCart }) => {
  const [step, setStep] = useState(1);
  const [shippingId, setShippingId] = useState('store');
  const [clientData, setClientData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    notes: ''
  });
  
  // Store the created order for step 3
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const selectedShipping = SHIPPING_OPTIONS.find(s => s.id === shippingId) || SHIPPING_OPTIONS[0];
  const total = subtotal + tax + selectedShipping.price;

  const isFormValid = clientData.name && clientData.email && clientData.phone;

  const handleConfirm = () => {
      // 1. Create Order
      const newOrder = onConfirm({
          ...clientData,
          shippingName: selectedShipping.name,
          shippingCost: selectedShipping.price
      });
      setCreatedOrder(newOrder);
      
      // 2. Clear Cart (via parent prop)
      onClearCart();

      // 3. Move to Step 3
      setStep(3);
  };

  const finalizeWhatsApp = () => {
      if (!createdOrder) return;
      
      // 1. Create the plain text message with normal newlines (\n)
      const itemsList = createdOrder.items.map(item => 
          `*${item.name}* (x${item.quantity})\n   > Incluye: _${item.includes}_`
      ).join('\n\n');

      const rawMessage = `Hola, soy *${createdOrder.clientName}*.\n\nHe realizado el pedido *#${createdOrder.id}* por un valor de *$${createdOrder.total.toLocaleString('es-CO')}*.\n\n*DETALLE DEL PEDIDO:*\n--------------------------------\n${itemsList}\n--------------------------------\n\nDeseo coordinar el pago y envío.`;

      // 2. Clean phone number
      const cleanPhone = config.ownerWhatsapp.replace(/\+/g, '').replace(/\s/g, '');

      // 3. Encode the ENTIRE message to handle special chars like #, &, spaces, etc.
      // This prevents the URL from breaking at the '#' character.
      const encodedMessage = encodeURIComponent(rawMessage);

      const waLink = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
      window.open(waLink, '_blank');
      onClose();
  };

  // Helper to get items to display (either current cart or confirmed order items)
  const displayItems = createdOrder ? createdOrder.items : cart;
  const displaySubtotal = createdOrder ? createdOrder.subtotal : subtotal;
  const displayShipping = createdOrder ? createdOrder.shippingCost : selectedShipping.price;
  const displayTotal = createdOrder ? createdOrder.total : total;

  return (
    <div className="fixed inset-0 z-50 bg-background-light overflow-y-auto no-print">
      <div className="min-h-screen flex flex-col">
        
        {/* Simple Checkout Header */}
        <header className="w-full py-6 px-6 border-b border-primary/10 bg-white flex justify-between items-center sticky top-0 z-10">
            <div className="text-center">
                <h1 className="font-display text-2xl tracking-widest text-secondary uppercase">BOWL</h1>
                <p className="font-display text-xs tracking-wider text-primary lowercase">checkout</p>
            </div>
            <button onClick={onClose} className="text-secondary/50 hover:text-primary flex items-center gap-1 text-sm font-bold uppercase tracking-wider">
                <X size={18}/> Cerrar
            </button>
        </header>

        <main className="flex-grow w-full max-w-7xl mx-auto px-4 py-8 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                
                {/* Left Column: Form / Steps */}
                <div className="lg:col-span-7 space-y-8">
                    {/* Breadcrumbs */}
                    <div className="flex items-center space-x-4 text-sm tracking-wide mb-8">
                        <span className={`${step === 1 ? 'text-primary font-bold' : 'text-gray-400'}`}>1. Datos</span>
                        <ChevronRight size={14} className="text-gray-300"/>
                        <span className={`${step === 2 ? 'text-primary font-bold' : 'text-gray-400'}`}>2. Revisión</span>
                        <ChevronRight size={14} className="text-gray-300"/>
                        <span className={`${step === 3 ? 'text-primary font-bold' : 'text-gray-400'}`}>3. Confirmación</span>
                    </div>

                    {step === 1 && (
                        <section className="animate-fade-in">
                            <h2 className="font-display text-3xl mb-6 text-secondary">Información de Contacto</h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Correo Electrónico *</label>
                                    <input className="w-full bg-white border border-gray-300 px-4 py-3 text-secondary focus:border-primary outline-none transition-colors" 
                                        type="email" value={clientData.email} onChange={e => setClientData({...clientData, email: e.target.value})} placeholder="tu@email.com"/>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Nombre Completo *</label>
                                        <input className="w-full bg-white border border-gray-300 px-4 py-3 text-secondary focus:border-primary outline-none transition-colors" 
                                            type="text" value={clientData.name} onChange={e => setClientData({...clientData, name: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Teléfono (WhatsApp) *</label>
                                        <input className="w-full bg-white border border-gray-300 px-4 py-3 text-secondary focus:border-primary outline-none transition-colors" 
                                            type="tel" value={clientData.phone} onChange={e => setClientData({...clientData, phone: e.target.value})} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Dirección de Envío</label>
                                    <input className="w-full bg-white border border-gray-300 px-4 py-3 text-secondary focus:border-primary outline-none transition-colors" 
                                        type="text" placeholder="Calle, Carrera, Número..." value={clientData.address} onChange={e => setClientData({...clientData, address: e.target.value})} />
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Ciudad</label>
                                        <input className="w-full bg-white border border-gray-300 px-4 py-3 text-secondary focus:border-primary outline-none transition-colors" 
                                            type="text" value={clientData.city} onChange={e => setClientData({...clientData, city: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Notas</label>
                                        <input className="w-full bg-white border border-gray-300 px-4 py-3 text-secondary focus:border-primary outline-none transition-colors" 
                                            type="text" placeholder="Instrucciones..." value={clientData.notes} onChange={e => setClientData({...clientData, notes: e.target.value})} />
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-gray-200">
                                    <h3 className="font-display text-xl mb-4 text-secondary">Método de Envío</h3>
                                    <div className="space-y-3">
                                        {SHIPPING_OPTIONS.map(opt => (
                                            <label key={opt.id} className={`flex items-center justify-between p-4 border cursor-pointer transition-all ${shippingId === opt.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}`}>
                                                <div className="flex items-center gap-3">
                                                    <input type="radio" name="shipping" checked={shippingId === opt.id} onChange={() => setShippingId(opt.id)} className="text-primary focus:ring-primary"/>
                                                    <span className="text-sm font-medium text-secondary">{opt.name}</span>
                                                </div>
                                                <span className="text-sm font-bold text-gray-600">{opt.price > 0 ? `$${opt.price.toLocaleString('es-CO')}` : 'Gratis / Por acordar'}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-end pt-6">
                                    <button 
                                        onClick={() => setStep(2)}
                                        disabled={!isFormValid}
                                        className="bg-primary hover:bg-[#7A6356] text-white px-8 py-3 uppercase tracking-widest text-sm font-semibold transition-colors duration-300 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Continuar a Revisión
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}

                    {step === 2 && (
                        <section className="animate-fade-in space-y-6">
                            <h2 className="font-display text-3xl mb-6 text-secondary">Revisión Final</h2>
                            <div className="bg-white p-6 border border-gray-200 space-y-4">
                                <div>
                                    <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-1 font-bold">Contacto</h4>
                                    <p className="text-secondary">{clientData.name} ({clientData.email})</p>
                                    <p className="text-secondary">{clientData.phone}</p>
                                </div>
                                <div className="border-t border-gray-100 pt-4">
                                    <h4 className="text-xs uppercase tracking-wider text-gray-500 mb-1 font-bold">Enviar a</h4>
                                    <p className="text-secondary">{clientData.address || 'No especificada'}, {clientData.city}</p>
                                    <p className="text-secondary text-sm italic mt-1">{clientData.notes}</p>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-8 border-t border-gray-200">
                                <button onClick={() => setStep(1)} className="text-sm uppercase tracking-wider text-gray-500 hover:text-secondary flex items-center">
                                    <ArrowLeft size={16} className="mr-1"/> Volver
                                </button>
                                <button onClick={handleConfirm} className="bg-primary hover:bg-[#7A6356] text-white px-8 py-3 uppercase tracking-widest text-sm font-semibold transition-colors duration-300 shadow-md">
                                    Confirmar Pedido
                                </button>
                            </div>
                        </section>
                    )}

                    {step === 3 && (
                        <section className="animate-fade-in text-center py-12 bg-white border border-primary/20 p-8 shadow-sm">
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-700 mb-6">
                                <Check size={40} />
                            </div>
                            <h2 className="font-display text-4xl text-secondary mb-4">¡Pedido Listo!</h2>
                            <p className="text-lg text-secondary/70 font-light max-w-md mx-auto mb-8">
                                Tu pedido ha sido generado correctamente. Para finalizar, <span className="font-bold">serás redirigido a WhatsApp</span> para coordinar el pago y envío.
                            </p>
                            
                            <div className="flex flex-col sm:flex-row justify-center gap-4">
                                <button 
                                    onClick={finalizeWhatsApp}
                                    className="bg-[#25D366] hover:bg-[#128C7E] text-white px-8 py-4 rounded-full uppercase tracking-widest text-sm font-bold transition-colors shadow-lg flex items-center justify-center gap-2"
                                >
                                    <MessageCircle size={20} /> Finalizar en WhatsApp
                                </button>
                            </div>
                        </section>
                    )}
                </div>

                {/* Right Column: Order Summary - Always visible in Step 1, 2 AND 3 (as requested summary) */}
                <div className="lg:col-span-5 mt-10 lg:mt-0">
                    <div className="bg-white p-8 border border-primary/20 sticky top-24">
                        <h3 className="font-display text-2xl mb-6 text-secondary">Resumen del Pedido</h3>
                        <div className="space-y-6 mb-8 max-h-80 overflow-y-auto pr-2">
                            {displayItems.map(item => (
                                <div key={item.id} className="flex gap-4 items-start">
                                    <div className="relative w-16 h-16 bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200">
                                        <img src={item.image || PLACEHOLDER_IMAGE} className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE} />
                                        <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold shadow-sm">{item.quantity}</span>
                                    </div>
                                    <div className="flex-grow">
                                        <h4 className="font-display text-base text-secondary leading-tight">{item.name}</h4>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-1">{item.includes}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-semibold text-secondary text-sm">${(item.price * item.quantity).toLocaleString('es-CO')}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3 text-sm text-secondary border-t border-gray-100 pt-6">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal</span>
                                <span className="font-medium">${displaySubtotal.toLocaleString('es-CO')}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Envío</span>
                                <span className="text-xs text-gray-500 italic">
                                    {displayShipping > 0 ? `$${displayShipping.toLocaleString('es-CO')}` : 'Por acordar'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-200">
                                <span className="font-display text-xl font-bold">Total</span>
                                <div className="text-right">
                                    <span className="text-xs text-gray-500 block mb-1">COP</span>
                                    <span className="font-display text-2xl font-bold text-primary">${displayTotal.toLocaleString('es-CO')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex justify-center items-center gap-2 text-xs text-gray-400 uppercase tracking-widest">
                            <Lock size={12} /> Checkout Seguro SSL
                        </div>
                    </div>
                </div>
            </div>
        </main>
      </div>
    </div>
  );
};

export default CheckoutModal;