import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { LogOut, Settings, Trash2, TrendingUp, ShoppingBag, Users, Package, Plus, Edit2, Search, Save, X, Download, FileSpreadsheet, Eye, EyeOff, Square, CheckSquare } from 'lucide-react';
import { Order, AdminConfig, Product, Client } from '../types';
import { DEFAULT_CONFIG } from '../constants';

interface AdminPanelProps {
  orders: Order[];
  products: Product[];
  setProducts: (products: Product[]) => void;
  onClose: () => void;
  onClearData: () => void;
  onDownloadPdf: (order: Order) => void;
  onDeleteOrders: (orderIds: string[]) => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  onConfigUpdate: (config: AdminConfig) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ orders, products, setProducts, onClose, onClearData, onDownloadPdf, onDeleteOrders, onShowToast, onConfigUpdate }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products' | 'clients' | 'settings'>('dashboard');
  const [config, setConfig] = useState<AdminConfig>(DEFAULT_CONFIG);
  
  // Product Form State
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});
  const [productSearch, setProductSearch] = useState('');
  
  // Order State
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());

  useEffect(() => {
    const savedConfig = localStorage.getItem('adminConfig');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  const saveConfig = () => {
    // Call parent handler to update App state immediately
    onConfigUpdate(config);
    onShowToast('Configuración guardada correctamente', 'success');
  };

  // --- Product Management Logic ---
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct.name || !currentProduct.price) return alert('Nombre y Precio son obligatorios');

    if (currentProduct.id) {
        // Edit existing
        const updated = products.map(p => p.id === currentProduct.id ? { ...p, ...currentProduct } as Product : p);
        setProducts(updated);
    } else {
        // Add new
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        const newProduct = { 
            ...currentProduct, 
            id: newId, 
            minOrder: currentProduct.minOrder || 1,
            category: currentProduct.category || 'General',
            includes: currentProduct.includes || '',
            active: true // Default to active
        } as Product;
        setProducts([...products, newProduct]);
    }
    setIsEditingProduct(false);
    setCurrentProduct({});
    onShowToast('Producto guardado', 'success');
  };

  const handleDeleteProduct = (id: number) => {
    if(window.confirm('¿Seguro que deseas eliminar este producto permanentemente?')) {
        setProducts(products.filter(p => p.id !== id));
        onShowToast('Producto eliminado', 'info');
    }
  };

  const handleToggleProductStatus = (product: Product) => {
      const updated = products.map(p => 
          p.id === product.id ? { ...p, active: !p.active } : p
      );
      setProducts(updated);
  };

  const openEditProduct = (product: Product) => {
    setCurrentProduct({...product});
    setIsEditingProduct(true);
  };

  // --- Order Selection Logic ---
  const toggleOrderSelection = (id: string) => {
      setSelectedOrders(prev => {
          const newSet = new Set(prev);
          if (newSet.has(id)) {
              newSet.delete(id);
          } else {
              newSet.add(id);
          }
          return newSet;
      });
  };

  const toggleAllOrders = () => {
      if (selectedOrders.size === filteredOrders.length) {
          setSelectedOrders(new Set());
      } else {
          setSelectedOrders(new Set(filteredOrders.map(o => o.id)));
      }
  };

  const handleBatchDelete = () => {
      if (selectedOrders.size === 0) return;
      if (window.confirm(`¿Estás seguro de eliminar ${selectedOrders.size} pedidos seleccionados?`)) {
          // Convert Set to Array and call parent handler
          onDeleteOrders(Array.from(selectedOrders));
          setSelectedOrders(new Set()); // Clear selection after delete
      }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.clientName.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.clientEmail.toLowerCase().includes(orderSearch.toLowerCase())
  ).reverse();

  // --- Clients Logic ---
  const clients: Client[] = useMemo(() => {
      const clientMap = new Map<string, Client>();
      orders.forEach(order => {
          const email = order.clientEmail.toLowerCase();
          if(!clientMap.has(email)) {
              clientMap.set(email, {
                  name: order.clientName,
                  email: order.clientEmail,
                  phone: order.clientPhone,
                  lastOrderDate: order.date,
                  totalOrders: 0,
                  totalSpent: 0
              });
          }
          const client = clientMap.get(email)!;
          client.totalOrders += 1;
          client.totalSpent += order.total;
          // Update details if newer
          if (new Date(order.date) > new Date(client.lastOrderDate)) {
             client.lastOrderDate = order.date;
             client.name = order.clientName; // Update name in case it changed
             client.phone = order.clientPhone;
          }
      });
      return Array.from(clientMap.values());
  }, [orders]);


  // --- Export Logic (Excel Friendly) ---
  const downloadExcel = () => {
    if (orders.length === 0) return alert('No hay datos para exportar.');
    let csvContent = "\uFEFF"; 
    csvContent += "ID;Fecha;Cliente;Email;Telefono;Envio;Costo Envio;Subtotal;Total;Estado\n";
    
    orders.forEach(order => {
      const cleanName = order.clientName.replace(/;/g, ",");
      const cleanShipping = (order.shippingName || "Recoger").replace(/;/g, ",");
      csvContent += `${order.id};${order.date};${cleanName};${order.clientEmail};${order.clientPhone};${cleanShipping};${order.shippingCost || 0};${order.subtotal};${order.total};${order.status}\n`;
    });

    const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reporte_ventas_excel_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Stats ---
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const last7Orders = orders.slice(-7).map((o, i) => ({ name: `Pedido ${i+1}`, total: o.total }));

  return (
    <div className="bg-[#F5F2EC] min-h-screen p-4 md:p-6 font-body">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 pt-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-secondary">Panel de Administración</h2>
            <p className="text-primary/70 text-sm">Gestiona tu tienda, productos y clientes</p>
          </div>
          <button onClick={onClose} className="flex items-center gap-2 text-secondary hover:text-error transition-colors px-4 py-2 border border-transparent hover:border-error rounded-lg">
            <LogOut size={20} /> <span className="hidden md:inline">Cerrar Sesión</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto no-scrollbar gap-6 mb-8 border-b border-primary/20 pb-1">
          {[
              { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
              { id: 'products', label: 'Productos', icon: Package },
              { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
              { id: 'clients', label: 'Clientes', icon: Users },
              { id: 'settings', label: 'Configuración', icon: Settings }
          ].map(tab => (
            <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 pb-2 px-1 font-bold whitespace-nowrap transition-colors ${activeTab === tab.id ? 'text-secondary border-b-2 border-secondary' : 'text-gray-400 hover:text-primary'}`}
            >
                <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENT AREA */}
        <div className="animate-fade-in min-h-[500px]">
            
            {/* --- DASHBOARD --- */}
            {activeTab === 'dashboard' && (
            <>
                {/* Stats Cards ... */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-sm shadow-sm border border-primary/10">
                    <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-full text-primary">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Ingresos Totales</p>
                        <h3 className="text-2xl font-bold text-secondary">${totalRevenue.toLocaleString('es-CO')}</h3>
                    </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-sm shadow-sm border border-primary/10">
                    <div className="flex items-center gap-4">
                    <div className="p-3 bg-secondary/10 rounded-full text-secondary">
                        <ShoppingBag size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Pedidos</p>
                        <h3 className="text-2xl font-bold text-secondary">{totalOrders}</h3>
                    </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-sm shadow-sm border border-primary/10">
                    <div className="flex items-center gap-4">
                    <div className="p-3 bg-success/10 rounded-full text-success">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Clientes Únicos</p>
                        <h3 className="text-2xl font-bold text-secondary">{clients.length}</h3>
                    </div>
                    </div>
                </div>
                </div>

                <div className="bg-white p-6 rounded-sm shadow-sm border border-primary/10 mb-8">
                <h3 className="text-lg font-bold text-secondary mb-4">Ventas Recientes</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={last7Orders}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="total" fill="#8B7355" radius={[4, 4, 0, 0]} />
                    </BarChart>
                    </ResponsiveContainer>
                </div>
                </div>
                
                <button 
                    onClick={downloadExcel}
                    className="flex items-center gap-2 bg-success text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition"
                >
                    <FileSpreadsheet size={18} /> Exportar Reporte Excel
                </button>
            </>
            )}

            {/* --- PRODUCTS --- */}
            {activeTab === 'products' && (
                <div className="bg-white rounded-sm shadow-sm border border-primary/10 p-6">
                    <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20}/>
                            <input 
                                type="text" 
                                placeholder="Buscar productos..." 
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                value={productSearch}
                                onChange={e => setProductSearch(e.target.value)}
                            />
                        </div>
                        <button 
                            onClick={() => { setCurrentProduct({}); setIsEditingProduct(true); }}
                            className="bg-primary text-white px-4 py-2 rounded-sm hover:bg-secondary transition flex items-center gap-2 whitespace-nowrap"
                        >
                            <Plus size={20}/> Nuevo Producto
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-[#F9F7F4] text-secondary border-b border-primary/10">
                                <tr>
                                    <th className="p-4 font-bold text-sm">ID</th>
                                    <th className="p-4 font-bold text-sm">Producto</th>
                                    <th className="p-4 font-bold text-sm">Categoría</th>
                                    <th className="p-4 font-bold text-sm">Precio</th>
                                    <th className="p-4 font-bold text-sm">Estado</th>
                                    <th className="p-4 font-bold text-sm text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map(p => (
                                    <tr key={p.id} className="border-b border-gray-50 hover:bg-[#F9F7F4] transition-colors">
                                        <td className="p-4 text-gray-400 text-sm">#{p.id}</td>
                                        <td className="p-4 font-medium text-secondary flex items-center gap-3">
                                            {p.image && <img src={p.image} className="w-10 h-10 rounded-sm object-cover border border-gray-200"/>}
                                            {p.name}
                                        </td>
                                        <td className="p-4 text-sm"><span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">{p.category}</span></td>
                                        <td className="p-4 font-bold text-success">${p.price.toLocaleString('es-CO')}</td>
                                        <td className="p-4">
                                            <button 
                                                onClick={() => handleToggleProductStatus(p)}
                                                className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${p.active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                                            >
                                                {p.active !== false ? <Eye size={12}/> : <EyeOff size={12}/>}
                                                {p.active !== false ? 'Activo' : 'Oculto'}
                                            </button>
                                        </td>
                                        <td className="p-4 text-right flex justify-end gap-2">
                                            <button onClick={() => openEditProduct(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" title="Editar"><Edit2 size={16}/></button>
                                            <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-error hover:bg-red-50 rounded" title="Eliminar"><Trash2 size={16}/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- ORDERS --- */}
            {activeTab === 'orders' && (
                <div className="bg-white rounded-sm shadow-sm border border-primary/10 p-6">
                    <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
                        <div className="relative flex-1 w-full bg-white">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20}/>
                            <input 
                                type="text" 
                                placeholder="Buscar pedido por ID, Cliente o Email..." 
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                value={orderSearch}
                                onChange={e => setOrderSearch(e.target.value)}
                            />
                        </div>
                        
                        {/* Batch Delete Button */}
                        {selectedOrders.size > 0 && (
                            <button 
                                onClick={handleBatchDelete}
                                className="bg-[#A85C5C] text-white px-6 py-3 rounded-sm hover:bg-red-700 transition flex items-center gap-2 animate-fade-in whitespace-nowrap shadow-sm font-bold"
                            >
                                <Trash2 size={18} /> Eliminar ({selectedOrders.size})
                            </button>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white">
                        <tr>
                            <th className="p-4 w-12 text-center">
                                <button onClick={toggleAllOrders} className="text-gray-400 hover:text-primary">
                                    {selectedOrders.size > 0 && selectedOrders.size === filteredOrders.length 
                                        ? <CheckSquare size={20} className="text-primary"/> 
                                        : <Square size={20} />
                                    }
                                </button>
                            </th>
                            <th className="p-4 font-bold text-secondary text-sm uppercase tracking-wide">ID</th>
                            <th className="p-4 font-bold text-secondary text-sm uppercase tracking-wide">Fecha</th>
                            <th className="p-4 font-bold text-secondary text-sm uppercase tracking-wide">Cliente</th>
                            <th className="p-4 font-bold text-secondary text-sm uppercase tracking-wide">Total</th>
                            <th className="p-4 font-bold text-secondary text-sm uppercase tracking-wide text-right">Acciones</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredOrders.length === 0 ? (
                            <tr><td colSpan={6} className="p-12 text-center text-gray-400">No se encontraron pedidos.</td></tr>
                        ) : (
                            filteredOrders.map((order) => {
                                const isSelected = selectedOrders.has(order.id);
                                return (
                                <tr key={order.id} className={`border-t border-gray-100 transition-colors ${isSelected ? 'bg-[#FFF8F0]' : 'hover:bg-[#F9F7F4]'}`}>
                                    <td className="p-4 text-center">
                                        <button onClick={() => toggleOrderSelection(order.id)} className="text-gray-400 hover:text-primary">
                                            {isSelected ? <CheckSquare size={20} className="text-primary"/> : <Square size={20} />}
                                        </button>
                                    </td>
                                    <td className="p-4 text-sm font-mono text-gray-500">#{order.id}</td>
                                    <td className="p-4 text-sm text-gray-600">{order.date}</td>
                                    <td className="p-4">
                                        <div className="font-bold text-secondary text-sm">{order.clientName}</div>
                                        <div className="text-xs text-gray-400">{order.clientEmail}</div>
                                    </td>
                                    <td className="p-4 font-bold text-success text-sm">${order.total.toLocaleString('es-CO')}</td>
                                    <td className="p-4 text-right">
                                        <button 
                                            type="button"
                                            onClick={(e) => { 
                                                e.preventDefault();
                                                e.stopPropagation(); 
                                                onDownloadPdf(order); 
                                            }}
                                            className="px-4 py-2 border border-blue-400 text-blue-500 hover:bg-blue-50 text-xs font-bold uppercase tracking-wider rounded-sm transition-colors inline-flex items-center gap-2"
                                        >
                                            <Download size={14} /> PDF
                                        </button>
                                    </td>
                                </tr>
                                )
                            })
                        )}
                        </tbody>
                    </table>
                    </div>
                </div>
            )}

            {/* --- CLIENTS --- */}
            {activeTab === 'clients' && (
                 <div className="bg-white rounded-sm shadow-sm border border-primary/10 overflow-hidden">
                 <div className="overflow-x-auto">
                   <table className="w-full text-left border-collapse">
                     <thead className="bg-[#F9F7F4] border-b border-primary/10">
                       <tr>
                         <th className="p-4 font-bold text-secondary text-sm">Cliente</th>
                         <th className="p-4 font-bold text-secondary text-sm">Contacto</th>
                         <th className="p-4 font-bold text-secondary text-sm">Último Pedido</th>
                         <th className="p-4 font-bold text-secondary text-sm text-center">Pedidos</th>
                         <th className="p-4 font-bold text-secondary text-sm text-right">Total Gastado</th>
                       </tr>
                     </thead>
                     <tbody>
                       {clients.length === 0 ? (
                         <tr><td colSpan={5} className="p-8 text-center text-gray-500">Aún no hay clientes.</td></tr>
                       ) : (
                         clients.map((client, idx) => (
                           <tr key={idx} className="border-t border-gray-100 hover:bg-[#F9F7F4] transition-colors">
                             <td className="p-4 font-medium text-secondary">{client.name}</td>
                             <td className="p-4 text-sm">
                                <div className="text-gray-600">{client.email}</div>
                                <div className="text-gray-400">{client.phone}</div>
                             </td>
                             <td className="p-4 text-sm text-gray-500">{client.lastOrderDate}</td>
                             <td className="p-4 text-center font-bold text-gray-700">{client.totalOrders}</td>
                             <td className="p-4 text-right font-bold text-success">${client.totalSpent.toLocaleString('es-CO')}</td>
                           </tr>
                         ))
                       )}
                     </tbody>
                   </table>
                 </div>
               </div>
            )}

            {/* --- SETTINGS --- */}
            {activeTab === 'settings' && (
            <div className="bg-white p-6 rounded-sm shadow-sm border border-primary/10 max-w-2xl">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Empresa</label>
                        <input 
                            type="text" 
                            value={config.companyName}
                            onChange={(e) => setConfig({...config, companyName: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">URL del Logo (Imagen)</label>
                        <input 
                            type="url" 
                            placeholder="https://ejemplo.com/logo.png"
                            value={config.logoUrl}
                            onChange={(e) => setConfig({...config, logoUrl: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                        <p className="text-xs text-gray-500 mt-1">Pega el enlace directo a tu logo alojado en internet.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Administración</label>
                        <input 
                            type="email" 
                            value={config.ownerEmail}
                            onChange={(e) => setConfig({...config, ownerEmail: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp (con código país)</label>
                        <input 
                            type="text" 
                            value={config.ownerWhatsapp}
                            onChange={(e) => setConfig({...config, ownerWhatsapp: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                    
                    <div className="pt-4 mt-4 border-t border-gray-100">
                        <label className="block text-sm font-bold text-primary mb-1">Cambiar Contraseña Admin</label>
                        <input 
                            type="text" 
                            value={config.passwordHash}
                            onChange={(e) => setConfig({...config, passwordHash: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                    
                    <div className="pt-4 flex gap-4 mt-4">
                        <button onClick={saveConfig} className="bg-primary text-white px-6 py-2 rounded-sm hover:bg-secondary transition flex items-center gap-2">
                            <Save size={18} /> Guardar Cambios
                        </button>
                        <button onClick={onClearData} className="bg-white border border-error text-error px-6 py-2 rounded-sm hover:bg-error hover:text-white transition flex items-center gap-2 ml-auto">
                            <Trash2 size={18} /> Resetear App
                        </button>
                    </div>
                </div>
            </div>
            )}
        </div>

        {/* --- PRODUCT EDIT MODAL --- */}
        {isEditingProduct && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div className="bg-white rounded-sm shadow-2xl max-w-lg w-full overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-light">
                        <h3 className="font-bold text-lg text-primary">{currentProduct.id ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                        <button onClick={() => setIsEditingProduct(false)}><X size={20} className="text-gray-400 hover:text-dark"/></button>
                    </div>
                    <form onSubmit={handleSaveProduct} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre</label>
                            <input type="text" required className="w-full p-2 border rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                value={currentProduct.name || ''} onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Precio</label>
                                <input type="number" required className="w-full p-2 border rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                    value={currentProduct.price || ''} onChange={e => setCurrentProduct({...currentProduct, price: parseInt(e.target.value)})} />
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mínimo Orden</label>
                                <input type="number" required className="w-full p-2 border rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                    value={currentProduct.minOrder || 1} onChange={e => setCurrentProduct({...currentProduct, minOrder: parseInt(e.target.value)})} />
                             </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Categoría</label>
                            <input type="text" list="categories" className="w-full p-2 border rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                value={currentProduct.category || ''} onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})} />
                            <datalist id="categories">
                                <option value="Rituales"/>
                                <option value="Navidad"/>
                                <option value="Flores"/>
                                <option value="Café"/>
                            </datalist>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Imagen URL (Enlace)</label>
                            <input type="url" className="w-full p-2 border rounded-sm focus:ring-1 focus:ring-primary outline-none"
                                placeholder="https://..."
                                value={currentProduct.image || ''} onChange={e => setCurrentProduct({...currentProduct, image: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Incluye (Descripción)</label>
                            <textarea className="w-full p-2 border rounded-sm focus:ring-1 focus:ring-primary outline-none h-24"
                                value={currentProduct.includes || ''} onChange={e => setCurrentProduct({...currentProduct, includes: e.target.value})} />
                        </div>
                        
                        <div className="pt-4">
                            <button type="submit" className="w-full bg-primary text-white py-3 rounded-sm font-bold hover:bg-secondary flex justify-center items-center gap-2">
                                <Save size={20} /> Guardar Producto
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;