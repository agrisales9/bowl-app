import React, { useState, useEffect, useMemo } from 'react';
import { ShoppingBag, Search, X, Trash2, Lock, Info, Heart, Filter, ChevronRight, ChevronDown, Check, Menu, Instagram, Facebook, Linkedin, Mail, ZoomIn, ShoppingCart, Minus, Plus } from 'lucide-react';
import { PRODUCTS as INITIAL_PRODUCTS, TAX_RATE, DEFAULT_CONFIG, PLACEHOLDER_IMAGE } from './constants';
import { Product, CartItem, Order, AdminConfig } from './types';
import ProductCard from './components/ProductCard';
import AdminPanel from './components/AdminPanel';
import AIBudgetAssistant from './components/AIBudgetAssistant';
import CheckoutModal from './components/CheckoutModal';
import CustomBowlBuilder from './components/CustomBowlBuilder';
import Toast from './components/Toast';

// Import jsPDF and autoTable
// @ts-ignore
import { jsPDF } from "jspdf";
// @ts-ignore
import autoTable from "jspdf-autotable";

// --- Helper: Convert Image to Base64 ---
const getBase64FromUrl = async (url: string): Promise<string> => {
    try {
        const data = await fetch(url);
        const blob = await data.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob); 
            reader.onloadend = () => {
                const base64data = reader.result;   
                resolve(base64data as string);
            }
        });
    } catch(e) {
        console.warn("Error converting image to base64", e);
        return "";
    }
}

const App: React.FC = () => {
  // --- STATE ---
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]); 
  const [orders, setOrders] = useState<Order[]>([]);
  const [config, setConfig] = useState<AdminConfig>(DEFAULT_CONFIG);

  const [categoryFilter, setCategoryFilter] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCustomBuilderOpen, setIsCustomBuilderOpen] = useState(false);
  
  // Product Detail Modal State
  const [productQty, setProductQty] = useState(1);
  
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');

  // --- INITIALIZATION & PERSISTENCE ---
  useEffect(() => {
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    else setProducts(INITIAL_PRODUCTS);

    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));

    const savedConfig = localStorage.getItem('adminConfig');
    if (savedConfig) {
        const parsed: AdminConfig = JSON.parse(savedConfig);
        // Ensure local logo is used if default was placeholder
        if (parsed.logoUrl && (parsed.logoUrl.startsWith('data:image/svg') || parsed.logoUrl.includes('placeholder'))) {
             const updatedConfig = { ...parsed, logoUrl: 'logo-bowl.jpg' };
             setConfig(updatedConfig);
             localStorage.setItem('adminConfig', JSON.stringify(updatedConfig));
        } else {
             setConfig(parsed);
        }
    } else {
        setConfig(DEFAULT_CONFIG);
    }
  }, []);

  useEffect(() => { if (products.length > 0) localStorage.setItem('products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem('orders', JSON.stringify(orders)); }, [orders]);

  // Reset quantity when product changes
  useEffect(() => {
      setProductQty(1);
  }, [selectedProduct]);

  // --- LOGIC ---
  const categories = useMemo(() => [...new Set(products.map(p => p.category))], [products]);
  
  const filteredProducts = useMemo(() => {
    let result = products;
    result = result.filter(p => p.active !== false);
    if (searchQuery) {
        result = result.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (categoryFilter === 'Favoritos') {
        result = result.filter(p => wishlist.includes(p.id));
    } else if (categoryFilter !== 'Todos') {
        result = result.filter(p => p.category === categoryFilter);
    }
    return result;
  }, [categoryFilter, searchQuery, products, wishlist]);

  const suggestions = useMemo(() => {
      if (!selectedProduct) return [];
      return products
        .filter(p => p.id !== selectedProduct.id && p.active !== false)
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);
  }, [selectedProduct, products]);

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartTax = cartSubtotal * TAX_RATE;
  const cartItemsTotal = cartSubtotal + cartTax;

  // --- HANDLERS ---
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => setToast({ message, type });

  // Update Config Real-time
  const handleConfigUpdate = (newConfig: AdminConfig) => {
      setConfig(newConfig);
      localStorage.setItem('adminConfig', JSON.stringify(newConfig));
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    if (product.isCustomBuilder) {
        setIsCustomBuilderOpen(true);
        if (selectedProduct) setSelectedProduct(null);
        return;
    }
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + quantity } : p);
      }
      return [...prev, { ...product, quantity }];
    });
    showToast(`¡${product.name} agregado!`, 'success');
    setIsCartOpen(true);
  };

  const toggleWishlist = (product: Product) => {
      setWishlist(prev => {
          if (prev.includes(product.id)) {
              showToast('Eliminado de favoritos', 'info');
              return prev.filter(id => id !== product.id);
          }
          showToast('Agregado a favoritos', 'success');
          return [...prev, product.id];
      });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast('Producto eliminado', 'info');
  };

  const clearCart = () => {
    if (window.confirm('¿Estás seguro de vaciar el carrito?')) {
        setCart([]);
        showToast('Carrito vaciado', 'info');
    }
  };

  const handleAdminLogin = () => {
    if (loginPassword === config.passwordHash) {
      setShowLoginModal(false);
      setLoginPassword('');
      setIsAdminOpen(true);
      showToast('Bienvenido Administrador', 'success');
    } else {
      showToast('Contraseña incorrecta', 'error');
    }
  };

  const processOrder = (clientData: any) => {
    const orderId = `Q-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const date = new Date().toISOString().slice(0, 10);
    const totalOrder = cartItemsTotal + (clientData.shippingCost || 0);

    const newOrder: Order = {
      id: orderId,
      date,
      clientName: clientData.name,
      clientEmail: clientData.email,
      clientPhone: clientData.phone,
      items: [...cart], 
      subtotal: cartSubtotal,
      tax: cartTax,
      shippingName: clientData.shippingName,
      shippingCost: clientData.shippingCost || 0,
      total: totalOrder,
      status: 'Pendiente',
      notes: clientData.notes
    };

    setOrders(prev => [...prev, newOrder]);
    return newOrder; 
  };

  const clearAllData = () => {
    if(window.confirm("ATENCIÓN: Esto borrará todo.")) {
        localStorage.clear();
        window.location.reload();
    }
  };

  const deleteOrders = (orderIds: string[]) => {
      setOrders(currentOrders => {
          const updated = currentOrders.filter(o => !orderIds.includes(o.id));
          return updated;
      });
      showToast(`${orderIds.length} Pedido(s) eliminado(s)`, 'success');
  };
  
  const handleDownloadPDF = async (order: Order) => {
      showToast('Generando PDF...', 'info');
      const doc = new jsPDF();
      const today = new Date();
      const validUntilDate = new Date(today);
      validUntilDate.setDate(today.getDate() + 15); 
      const dateString = today.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
      const validUntilString = validUntilDate.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });

      doc.setFillColor(139, 115, 102); // Primary #8B7366
      doc.rect(0, 0, 210, 25, 'F');

      try {
        if(config.logoUrl) {
            let imgData = config.logoUrl;
            if (!imgData.startsWith('data:')) {
                const base64 = await getBase64FromUrl(config.logoUrl);
                if (base64) imgData = base64;
            }
            doc.addImage(imgData, 'JPEG', 14, 35, 30, 30);
        }
      } catch (e) { console.warn("Logo error", e); }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text("Propuesta Comercial", 105, 17, { align: "center" });
      
      doc.setTextColor(139, 115, 102);
      doc.setFontSize(14);
      doc.text("regalos empresariales", 105, 45, { align: "center" });
      
      doc.setFont("helvetica", "normal");
      doc.setTextColor(0);
      doc.setFontSize(10);
      doc.text(`Medellín, ${dateString}`, 14, 80);
      
      doc.setFont("helvetica", "bold");
      doc.text("Señores:", 14, 90);
      doc.text(order.clientName.toUpperCase(), 14, 95);
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Cotización #: ${order.id}`, 140, 80);
      doc.text(`Válido hasta: ${validUntilString}`, 140, 85);

      doc.setFont("helvetica", "bold");
      doc.text("DETALLE DE COTIZACIÓN", 14, 110);

      const tableColumn = ["BOWL / PRODUCTO", "CANTIDAD", "PRECIO UNIT.", "TOTAL"];
      const tableRows = order.items.map(item => [
          { content: `${item.name.toUpperCase()}\n\n${item.includes.split(', ').join('\n')}`, styles: { fontStyle: 'bold' as const } }, 
          { content: item.quantity, styles: { halign: 'center' as const, valign: 'top' as const } },
          { content: `$${item.price.toLocaleString('es-CO')}`, styles: { halign: 'right' as const, valign: 'top' as const } },
          { content: `$${(item.price * item.quantity).toLocaleString('es-CO')}`, styles: { halign: 'right' as const, valign: 'top' as const } }
      ]);

      autoTable(doc, {
          startY: 115,
          head: [tableColumn],
          body: tableRows,
          theme: 'plain', 
          headStyles: { 
              fillColor: [245, 242, 236], 
              textColor: [139, 115, 102], 
              fontStyle: 'bold', 
              lineWidth: 0, 
          },
          bodyStyles: { 
              textColor: [0, 0, 0],
              lineWidth: 0.1,
              lineColor: [200, 200, 200],
              cellPadding: 4
          },
      });

      // @ts-ignore
      let finalY = doc.lastAutoTable.finalY;
      if (finalY > 230) { doc.addPage(); finalY = 20; }

      doc.setFont("helvetica", "normal");
      doc.setDrawColor(200);
      doc.rect(104, finalY, 92, 8);
      doc.text("Subtotal", 106, finalY + 6);
      doc.text(`$${order.subtotal.toLocaleString('es-CO')}`, 194, finalY + 6, { align: "right" });
      
      doc.rect(104, finalY + 8, 92, 8);
      doc.text("Envío", 106, finalY + 14);
      doc.text(`$${order.shippingCost.toLocaleString('es-CO')}`, 194, finalY + 14, { align: "right" });
      
      doc.setFillColor(139, 115, 102);
      doc.rect(104, finalY + 16, 92, 10, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Total con IVA", 106, finalY + 23);
      doc.text(`$${order.total.toLocaleString('es-CO')}`, 194, finalY + 23, { align: "right" });
      
      // Footer Notes
      finalY += 35;
      doc.setTextColor(0);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("TÉRMINOS Y CONDICIONES:", 14, finalY);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("1. Esta cotización tiene una validez de 15 días a partir de la fecha de emisión.", 14, finalY + 6);
      doc.text("2. Personalización: Se puede incluir tarjeta con mensaje personalizado o marcado de la caja", 14, finalY + 11);
      doc.text("   de madera con el logo de la empresa para pedidos superiores a 10 unidades.", 14, finalY + 15);
      doc.text("3. Tiempos de entrega: 3 a 5 días hábiles en ciudades principales.", 14, finalY + 20);

      doc.save(`Cotizacion_${order.id}.pdf`);
      showToast('PDF Descargado', 'success');
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-background-light text-secondary font-body pb-20 md:pb-0 transition-colors duration-300">
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* --- HEADER --- */}
      <header className="w-full bg-background-light pt-8 pb-6 px-6 md:px-12 sticky top-0 z-50 border-b border-primary/10 shadow-sm no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
            <div className="flex-1 flex justify-center md:justify-start">
                <div className="flex items-center gap-4">
                    <div className="text-center">
                        <h1 className="font-display text-4xl tracking-widest text-secondary uppercase font-medium">Bowl</h1>
                        <span className="font-display text-sm tracking-[0.2em] text-primary lowercase italic block mt-1">regalos</span>
                    </div>
                    {/* Logo Configured */}
                    <img 
                        src={config.logoUrl || "logo-bowl.jpg"} 
                        alt="Logo" 
                        className="h-16 w-auto object-contain hidden sm:block mix-blend-multiply"
                        onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                    />
                </div>
            </div>
            
            <nav className="flex-1 flex justify-center">
                 <span className="font-display text-lg text-primary italic">Detalles que enamoran</span>
            </nav>

            <div className="flex-1 flex justify-center md:justify-end items-center gap-6">
                <div className="relative hidden lg:block">
                    <input 
                        type="text" 
                        placeholder="Buscar..." 
                        className="pl-2 pr-8 py-1 bg-transparent border-b border-secondary/20 focus:border-primary outline-none text-sm w-32 focus:w-48 transition-all font-body"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                    <Search className="absolute right-0 top-1 text-secondary/50" size={16}/>
                </div>

                <button 
                    onClick={() => setShowLoginModal(true)}
                    className="text-secondary hover:text-primary transition-colors"
                    title="Admin"
                >
                    <Lock size={18} />
                </button>

                <button 
                    className="relative text-secondary hover:text-primary transition-colors"
                    onClick={() => setIsCartOpen(true)}
                >
                    <ShoppingBag size={24} />
                    {cart.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                            {cart.reduce((acc, item) => acc + item.quantity, 0)}
                        </span>
                    )}
                </button>
            </div>
        </div>
      </header>

      {isAdminOpen ? (
        <AdminPanel 
            orders={orders} 
            products={products} 
            setProducts={setProducts} 
            onClose={() => setIsAdminOpen(false)} 
            onClearData={clearAllData}
            onDownloadPdf={handleDownloadPDF}
            onDeleteOrders={deleteOrders}
            onShowToast={showToast}
            onConfigUpdate={handleConfigUpdate}
        />
      ) : (
      <>
      {/* --- HERO SECTION --- */}
      {!searchQuery && categoryFilter === 'Todos' && (
        <div className="relative bg-[#5A463B] text-white overflow-hidden no-print">
             <div className="absolute inset-0 bg-black/10 z-0"></div>
             <div className="max-w-7xl mx-auto px-6 py-20 relative z-10 text-center md:text-left flex flex-col md:flex-row items-center gap-12">
                <div className="flex-1 space-y-6 animate-fade-in-up">
                    <div className="inline-block bg-[#C5A065]/20 text-[#C5A065] px-4 py-1 rounded-sm text-xs font-bold tracking-widest uppercase">Nueva Colección 2024</div>
                    <h2 className="font-display text-5xl md:text-6xl text-[#F5F2EC] leading-tight">Detalles que dejan huella</h2>
                    <p className="font-display text-xl text-[#F5F2EC]/80 leading-relaxed italic max-w-xl">
                        Sorprende a tus colaboradores y clientes con regalos empresariales únicos, personalizados y llenos de significado.
                    </p>
                </div>
                <div className="hidden md:block w-1/3">
                     <img 
                        src={config.logoUrl || PLACEHOLDER_IMAGE} 
                        alt="Hero"
                        className="w-full max-w-xs mx-auto object-contain drop-shadow-2xl rounded-sm transform hover:scale-105 transition-transform duration-700"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                </div>
             </div>
        </div>
      )}

      {/* --- MAIN CATALOG --- */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-20" id="catalog">
            {/* Filters */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 pb-6 border-b border-primary/20 gap-4 no-print">
                <div className="flex flex-wrap justify-center gap-2">
                    <button 
                        onClick={() => setCategoryFilter('Todos')}
                        className={`px-6 py-2 font-body text-sm uppercase tracking-wide transition-all ${categoryFilter === 'Todos' ? 'bg-primary text-white' : 'text-secondary hover:bg-white border border-transparent hover:border-primary/30'}`}
                    >
                        Todos
                    </button>
                    <div className="relative group">
                        <button className="px-6 py-2 text-secondary hover:bg-white border border-transparent hover:border-primary/30 font-body text-sm uppercase tracking-wide flex items-center gap-2">
                            Categorías <ChevronDown size={14}/>
                        </button>
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-xl border border-primary/10 rounded-sm z-20 hidden group-hover:block animate-fade-in">
                            {categories.sort().map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategoryFilter(cat)}
                                    className={`w-full text-left px-4 py-3 text-sm hover:bg-background-light text-secondary transition-colors ${categoryFilter === cat ? 'font-bold text-primary' : ''}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button 
                        onClick={() => setCategoryFilter(categoryFilter === 'Favoritos' ? 'Todos' : 'Favoritos')}
                        className={`px-6 py-2 font-body text-sm uppercase tracking-wide flex items-center gap-2 transition-all ${categoryFilter === 'Favoritos' ? 'bg-error text-white' : 'text-secondary hover:text-error'}`}
                    >
                        <Heart size={14} className={categoryFilter === 'Favoritos' ? "fill-current" : ""}/> Favoritos
                    </button>
                </div>
            </div>

            {/* A.I. Assistant */}
            {!isAdminOpen && !searchQuery && categoryFilter === 'Todos' && (
                <AIBudgetAssistant products={products} currentTotal={cartItemsTotal} onAddProduct={addToCart} />
            )}

            {/* Product Grid */}
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-16 no-print">
                {filteredProducts.map(product => (
                    <ProductCard 
                        key={product.id} 
                        product={product} 
                        isWishlisted={wishlist.includes(product.id)}
                        onAdd={addToCart}
                        onToggleWishlist={toggleWishlist}
                        onClick={setSelectedProduct}
                    />
                ))}
            </div>
            
            {filteredProducts.length === 0 && (
                <div className="text-center py-20 text-secondary/60 bg-white border border-dashed border-primary/20 rounded-sm">
                    <p className="font-display text-xl mb-2">No se encontraron productos.</p>
                    <button onClick={() => setCategoryFilter('Todos')} className="text-sm border-b border-primary text-primary">Ver todos</button>
                </div>
            )}
      </main>

      {/* --- CART DRAWER --- */}
      <div className={`fixed inset-0 z-50 transition-opacity duration-300 ${isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className={`absolute right-0 top-0 h-full w-full sm:w-[500px] bg-background-light shadow-2xl transform transition-transform duration-300 flex flex-col ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
               
               <div className="p-8 border-b border-primary/10 flex justify-between items-center bg-white">
                  <h2 className="font-display text-2xl text-secondary">Tu Carrito</h2>
                  <button onClick={() => setIsCartOpen(false)} className="text-secondary/50 hover:text-primary transition-colors"><X size={24} /></button>
               </div>

               <div className="flex-1 overflow-y-auto p-8">
                  {cart.length === 0 ? (
                      <div className="text-center py-20 opacity-50">
                          <ShoppingBag size={48} className="mx-auto mb-4"/>
                          <p>Tu carrito está vacío</p>
                      </div>
                  ) : (
                      <div className="space-y-6">
                          {cart.map(item => (
                              <div key={item.id} className="flex gap-4 bg-white p-4 border border-primary/10 shadow-sm rounded-sm">
                                  <div className="w-20 h-20 bg-gray-100 shrink-0 overflow-hidden">
                                      <img src={item.image || PLACEHOLDER_IMAGE} className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE} />
                                  </div>
                                  <div className="flex-1">
                                      <div className="flex justify-between items-start">
                                          <h4 className="font-display text-lg text-secondary leading-tight">{item.name}</h4>
                                          <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-error"><X size={16}/></button>
                                      </div>
                                      <div className="flex justify-between items-end mt-4">
                                          <div className="flex items-center border border-primary/20">
                                              <button onClick={() => updateQuantity(item.id, -1)} className="px-2 py-1 hover:bg-primary/10 text-secondary">-</button>
                                              <span className="px-2 text-sm font-body min-w-[20px] text-center">{item.quantity}</span>
                                              <button onClick={() => updateQuantity(item.id, 1)} className="px-2 py-1 hover:bg-primary/10 text-secondary">+</button>
                                          </div>
                                          <span className="font-display text-lg text-primary">${(item.price * item.quantity).toLocaleString('es-CO')}</span>
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
               </div>

               {cart.length > 0 && (
                   <div className="p-8 bg-white border-t border-primary/10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                       <div className="space-y-2 mb-6 text-sm text-secondary/80">
                           <div className="flex justify-between"><span>Subtotal</span><span>${cartSubtotal.toLocaleString('es-CO')}</span></div>
                           <div className="flex justify-between"><span>IVA ({TAX_RATE * 100}%)</span><span>${cartTax.toLocaleString('es-CO')}</span></div>
                           <div className="flex justify-between font-display text-xl text-primary mt-4 pt-4 border-t border-primary/10"><span>Total</span><span>${cartItemsTotal.toLocaleString('es-CO')}</span></div>
                       </div>
                       <button 
                           onClick={() => setIsCheckoutOpen(true)}
                           className="w-full bg-primary hover:bg-[#7A6356] text-white font-body text-sm uppercase tracking-wider py-4 transition-colors shadow-md"
                       >
                           Procesar Pedido
                       </button>
                       <button onClick={clearCart} className="w-full text-center mt-4 text-xs text-error hover:underline cursor-pointer">Vaciar Carrito</button>
                   </div>
               )}
          </div>
      </div>
      </>
      )}

      {/* --- FOOTER --- */}
      <footer className="bg-white border-t border-primary/10 py-16 px-6 md:px-12 mt-12 no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
            <div className="flex-1 space-y-6">
                <div>
                    <h2 className="font-display text-3xl tracking-widest text-secondary uppercase font-medium">Bowl</h2>
                    <span className="font-display text-sm tracking-[0.2em] text-primary lowercase italic block mt-1">regalos</span>
                </div>
                <p className="text-secondary/60 text-sm leading-relaxed max-w-xs">
                    Creamos experiencias en forma de Bowls. Regalos empresariales perfectos, diseñados a la medida según tus gustos.
                </p>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-8">
                <div>
                    <h4 className="font-display text-lg text-secondary mb-4">Enlaces Rápidos</h4>
                    <ul className="space-y-2 text-sm text-secondary/60">
                        <li><a href="#" className="hover:text-primary transition-colors">Preguntas Frecuentes</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors">Política de Envíos</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors">Términos y Condiciones</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-display text-lg text-secondary mb-4">Ayuda</h4>
                    <ul className="space-y-2 text-sm text-secondary/60">
                        <li><a href="#" className="hover:text-primary transition-colors">Contacto</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors">Soporte</a></li>
                    </ul>
                </div>
            </div>
            <div className="flex-1">
                <h4 className="font-display text-lg text-secondary mb-4">Suscríbete</h4>
                <p className="text-secondary/60 text-sm mb-4">Recibe noticias y ofertas exclusivas.</p>
                <div className="flex border-b border-primary pb-2">
                    <input className="w-full bg-transparent border-none text-secondary placeholder-secondary/40 focus:ring-0 px-0 py-1 outline-none font-body text-sm" placeholder="Tu correo electrónico" type="email"/>
                    <button className="text-primary font-bold text-sm uppercase hover:text-secondary transition-colors">Enviar</button>
                </div>
                <div className="flex gap-4 mt-8 text-secondary/60">
                    <Facebook size={20} className="hover:text-primary cursor-pointer transition-colors"/>
                    <Instagram size={20} className="hover:text-primary cursor-pointer transition-colors"/>
                    <Linkedin size={20} className="hover:text-primary cursor-pointer transition-colors"/>
                </div>
            </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-gray-100 text-center">
            <p className="text-xs text-secondary/40 uppercase tracking-widest">© 2024 BOWL Regalos. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* --- MODALS --- */}
      
      {/* IMPROVED PRODUCT DETAIL MODAL (Matching provided HTML) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[60] bg-background-light overflow-y-auto no-print">
            <div className="min-h-screen">
                {/* Modal Header */}
                <header className="w-full py-8 px-6 lg:px-12 bg-background-light border-b border-primary/20">
                    <div className="max-w-7xl mx-auto flex flex-col items-center">
                        <div className="mb-6 text-center">
                            <h1 className="font-display text-4xl lg:text-5xl tracking-widest text-secondary">B O W L</h1>
                            <p className="font-display text-lg italic tracking-widest text-primary mt-1">regalos</p>
                        </div>
                        <nav className="flex items-center space-x-6">
                            <button onClick={() => setSelectedProduct(null)} className="text-secondary hover:text-primary transition-colors flex items-center gap-2">
                                <X size={20} /> <span className="font-display uppercase tracking-wide text-sm">Cerrar</span>
                            </button>
                        </nav>
                    </div>
                </header>

                <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6">
                    <nav aria-label="Breadcrumb" className="flex text-sm text-primary font-light">
                        <ol className="inline-flex items-center space-x-1 md:space-x-3">
                            <li className="inline-flex items-center"><span className="hover:underline cursor-pointer" onClick={() => setSelectedProduct(null)}>Inicio</span></li>
                            <li><span className="mx-2">/</span></li>
                            <li className="inline-flex items-center"><span className="hover:underline cursor-pointer">{selectedProduct.category}</span></li>
                            <li><span className="mx-2">/</span></li>
                            <li aria-current="page"><span className="font-medium text-secondary">{selectedProduct.name}</span></li>
                        </ol>
                    </nav>
                </div>

                <main className="max-w-7xl mx-auto px-6 lg:px-12 pb-20">
                    <div className="lg:grid lg:grid-cols-2 lg:gap-x-16 lg:items-start">
                        {/* Images Section */}
                        <div className="flex flex-col-reverse lg:flex-row gap-4">
                            {/* Dummy Thumbnails matching the design */}
                            <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible py-2 lg:py-0 w-full lg:w-24 shrink-0">
                                {[1, 2, 3].map((i) => (
                                    <button key={i} className={`aspect-square w-20 lg:w-full border p-1 transition-colors ${i===1 ? 'border-primary' : 'border-transparent hover:border-primary/40 opacity-70 hover:opacity-100'}`}>
                                        <img src={selectedProduct.image || PLACEHOLDER_IMAGE} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                            {/* Main Image */}
                            <div className="w-full aspect-[4/5] bg-white shadow-sm relative group overflow-hidden">
                                <img 
                                    src={selectedProduct.image || PLACEHOLDER_IMAGE} 
                                    alt={selectedProduct.name} 
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" 
                                />
                                <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-full cursor-pointer hover:bg-white transition-colors">
                                    <ZoomIn className="text-secondary" size={20} />
                                </div>
                            </div>
                        </div>

                        {/* Product Info */}
                        <div className="mt-10 px-0 sm:mt-16 sm:px-0 lg:mt-0">
                            <span className="text-primary font-bold tracking-widest text-xs uppercase mb-2 block">{selectedProduct.category}</span>
                            <h1 className="text-4xl lg:text-5xl font-display text-secondary mb-4">{selectedProduct.name}</h1>
                            <div className="mt-3">
                                <p className="text-3xl text-primary font-display">${selectedProduct.price.toLocaleString('es-CO')} COP</p>
                            </div>
                            <div className="mt-8 prose prose-stone">
                                <p className="font-body text-secondary leading-relaxed">
                                    Una experiencia sensorial diseñada para regalar momentos. Este bowl incluye una selección curada de productos de alta calidad.
                                </p>
                                <div className="mt-4 p-4 bg-white border border-primary/10 rounded-sm">
                                    <h4 className="font-display text-sm uppercase tracking-wide text-secondary mb-2">Incluye:</h4>
                                    <p className="font-light text-sm text-secondary/80 leading-relaxed">{selectedProduct.includes}</p>
                                </div>
                            </div>

                            <div className="mt-8 border-t border-primary/20 pt-8">
                                <div className="flex items-center mb-6">
                                    <label className="mr-4 text-secondary font-display">Cantidad:</label>
                                    <div className="flex items-center border border-primary/30">
                                        <button onClick={() => setProductQty(Math.max(1, productQty - 1))} className="px-3 py-1 text-secondary hover:bg-primary/10 transition-colors"><Minus size={16}/></button>
                                        <input className="w-12 text-center border-none bg-transparent focus:ring-0 p-1 text-secondary font-bold" value={productQty} readOnly />
                                        <button onClick={() => setProductQty(productQty + 1)} className="px-3 py-1 text-secondary hover:bg-primary/10 transition-colors"><Plus size={16}/></button>
                                    </div>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button 
                                        onClick={() => { addToCart(selectedProduct, productQty); setSelectedProduct(null); }}
                                        className="flex-1 bg-primary border border-transparent py-4 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-secondary font-display tracking-wider transition-all shadow-md hover:shadow-lg gap-2"
                                    >
                                        <ShoppingCart size={18}/> Agregar al Carrito
                                    </button>
                                    <button onClick={() => toggleWishlist(selectedProduct)} className="flex-none bg-transparent border border-primary py-4 px-6 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all">
                                        <Heart size={20} className={wishlist.includes(selectedProduct.id) ? "fill-current" : ""}/>
                                    </button>
                                </div>

                                <div className="mt-10 space-y-4">
                                    <details className="group border-b border-primary/20 pb-4 cursor-pointer">
                                        <summary className="flex justify-between items-center font-display text-lg text-secondary list-none">
                                            <span>Detalles de Envío</span>
                                            <span className="transition group-open:rotate-180"><ChevronDown size={20}/></span>
                                        </summary>
                                        <p className="text-secondary/70 mt-4 font-light text-sm">
                                            Realizamos envíos a todo el país. El tiempo de entrega estimado es de 3 a 5 días hábiles en ciudades principales. Para Bogotá entregas en 24 horas.
                                        </p>
                                    </details>
                                    <details className="group border-b border-primary/20 pb-4 cursor-pointer">
                                        <summary className="flex justify-between items-center font-display text-lg text-secondary list-none">
                                            <span>Personalización</span>
                                            <span className="transition group-open:rotate-180"><ChevronDown size={20}/></span>
                                        </summary>
                                        <p className="text-secondary/70 mt-4 font-light text-sm">
                                            Podemos incluir una tarjeta con mensaje personalizado o marcar la caja de madera con el logo de tu empresa para pedidos superiores a 10 unidades.
                                        </p>
                                    </details>
                                </div>
                            </div>
                        </div>
                    </div>

                    <section className="mt-24 border-t border-primary/20 pt-16">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-display text-secondary mb-2">También te podría gustar</h2>
                            <p className="text-primary font-light italic">Complementa tu experiencia</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-6 xl:gap-x-8">
                            {suggestions.map((suggestion) => (
                                <div key={suggestion.id} className="group relative cursor-pointer" onClick={() => setSelectedProduct(suggestion)}>
                                    <div className="aspect-[1/1] w-full overflow-hidden bg-gray-200 relative">
                                        <img src={suggestion.image || PLACEHOLDER_IMAGE} className="h-full w-full object-cover object-center lg:h-full lg:w-full group-hover:scale-105 transition-transform duration-500" />
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                                    </div>
                                    <div className="mt-4 flex justify-between">
                                        <div>
                                            <h3 className="text-lg font-display text-secondary">
                                                <span aria-hidden="true" className="absolute inset-0"></span>
                                                {suggestion.name}
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">{suggestion.category}</p>
                                        </div>
                                        <p className="text-lg font-medium text-primary">${suggestion.price.toLocaleString('es-CO')}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>
            </div>
        </div>
      )}

      {isCustomBuilderOpen && (
          <CustomBowlBuilder 
             onClose={() => setIsCustomBuilderOpen(false)} 
             onAdd={(p) => addToCart(p)}
          />
      )}

      {isCheckoutOpen && (
          <CheckoutModal 
            cart={cart}
            subtotal={cartSubtotal}
            tax={cartTax}
            config={config}
            onClose={() => setIsCheckoutOpen(false)}
            onConfirm={processOrder}
            onClearCart={() => setCart([])}
          />
      )}

      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm no-print">
            <div className="bg-white rounded-sm p-8 max-w-sm w-full shadow-2xl border border-primary/20">
                <h2 className="text-2xl font-display text-center mb-2 text-secondary">Acceso Admin</h2>
                <input 
                    type="password" 
                    placeholder="Contraseña" 
                    className="w-full p-3 border border-primary/30 rounded-sm mb-4 text-center mt-4 outline-none focus:border-primary"
                    autoFocus
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                />
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => setShowLoginModal(false)} className="py-2 text-secondary/60 hover:text-secondary">Cancelar</button>
                    <button onClick={handleAdminLogin} className="py-2 bg-primary text-white rounded-sm hover:bg-secondary">Entrar</button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default App;