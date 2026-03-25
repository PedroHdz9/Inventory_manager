import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Package,
  ArrowUpRight,
  ArrowDownLeft,
  AlertTriangle,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Menu,
  X,
  TrendingUp,
  DollarSign,
  Box,
  ChevronRight,
  Bell,
  LogOut,
  Settings,
  User
} from 'lucide-react';

// --- Estilo ---
const COLORS = {
  primary: '#0f172a', // Slate
  accent: '#3b82f6', // Blue
  success: '#10b981', // Emerald
  warning: '#f59e0b', // Amber
  danger: '#ef4444', // Red
  bg: '#f8fafc', // Slate
  card: '#ffffff'
};

// --- Datos Inicial ---
const INITIAL_PRODUCTS = [
  { id: '1', name: 'Servidor Pro L-100', sku: 'SRV-100-PRO', category: 'Hardware', stock: 12, minStock: 5, price: 1200.0, status: 'In Stock' },
  { id: '2', name: 'Switch Gestionable 24p', sku: 'NET-SW-24', category: 'Networking', stock: 4, minStock: 10, price: 450.0, status: 'Low Stock' },
  { id: '3', name: 'Cable Fibra Óptica 10m', sku: 'CAB-FO-10', category: 'Accesorios', stock: 45, minStock: 20, price: 25.5, status: 'In Stock' },
  { id: '4', name: 'Router Enterprise X5', sku: 'NET-RT-X5', category: 'Networking', stock: 0, minStock: 2, price: 890.0, status: 'Out of Stock' },
  { id: '5', name: 'Modulo SFP+ 10G', sku: 'ACC-SFP-10', category: 'Accesorios', stock: 8, minStock: 15, price: 75.0, status: 'Low Stock' }
];

const INITIAL_MOVEMENTS = [];

const STORAGE_KEYS = {
  products: 'inventory_manager_products',
  movements: 'inventory_manager_movements'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [products, setProducts] = useState(() => {
    if (typeof window === 'undefined') {
      return INITIAL_PRODUCTS;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.products);
      if (!saved) return INITIAL_PRODUCTS;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return INITIAL_PRODUCTS;
      return parsed.map((p) => ({
        ...p,
        stock: Number(p.stock) || 0,
        minStock: Number(p.minStock) || 0,
        price: Number(p.price) || 0
      }));
    } catch {
      return INITIAL_PRODUCTS;
    }
  });
  const [movements, setMovements] = useState(() => {
    if (typeof window === 'undefined') {
      return INITIAL_MOVEMENTS;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.movements);
      if (!saved) return INITIAL_MOVEMENTS;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return INITIAL_MOVEMENTS;
      return parsed;
    } catch {
      return INITIAL_MOVEMENTS;
    }
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [sortMode, setSortMode] = useState('none');
  const [actionMenuForId, setActionMenuForId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    category: '',
    stock: '',
    minStock: '',
    price: ''
  });

  // --- Guardado en local Storage ---
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(movements));
    } catch {
    }
  }, [movements]);

  // --- Logica de Negocio ---
  const stats = useMemo(() => {
    const totalValue = products.reduce((acc, p) => acc + p.stock * p.price, 0);
    const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const outOfStockCount = products.filter((p) => p.stock === 0).length;
    return { totalValue, lowStockCount, outOfStockCount, totalItems: products.length };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const base = products.filter(
      (p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sorted = [...base];

    if (sortMode === 'quantity') {
      sorted.sort((a, b) => b.stock - a.stock);
    } else if (sortMode === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
    }

    return sorted;
  }, [products, searchTerm, sortMode]);

  // --- Componentes Interfaz ---
  const SidebarItem = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        activeTab === id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <Icon size={20} />
      {isSidebarOpen && <span className="font-medium">{label}</span>}
    </button>
  );

  const StatusBadge = ({ status }) => {
    const styles = {
      'In Stock': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'Low Stock': 'bg-amber-100 text-amber-700 border-amber-200',
      'Out of Stock': 'bg-red-100 text-red-700 border-red-200'
    };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${styles[status]}`}
      >
        {status}
      </span>
    );
  };

  const addMovementEntry = (entry) => {
    const now = new Date();
    const timestamp = now.toISOString();

    setMovements((prev) => [
      {
        id: `mv_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        ...entry
      },
      ...prev
    ]);
  };

  const openAddModal = () => {
    setEditingProductId(null);
    setNewProduct({
      name: '',
      sku: '',
      category: '',
      stock: '',
      minStock: '',
      price: ''
    });
    setIsAddModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProductId(product.id);
    setNewProduct({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || '',
      stock: String(product.stock ?? ''),
      minStock: String(product.minStock ?? ''),
      price: String(product.price ?? '')
    });
    setIsAddModalOpen(true);
  };

  const handleNewProductChange = (field, value) => {
    setNewProduct((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddProductSubmit = (event) => {
    event.preventDefault();

    const name = newProduct.name.trim();
    const sku = newProduct.sku.trim();

    if (!name || !sku) {
      return;
    }

    const stock = Number(newProduct.stock) || 0;
    const minStock = Number(newProduct.minStock) || 0;
    const price = Number(newProduct.price) || 0;

    let status = 'In Stock';
    if (stock === 0) {
      status = 'Out of Stock';
    } else if (stock <= minStock) {
      status = 'Low Stock';
    }

    if (editingProductId) {
      const before = products.find((p) => p.id === editingProductId);

      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? {
                ...p,
                name,
                sku,
                category: newProduct.category.trim() || 'Sin categoría',
                stock,
                minStock,
                price,
                status
              }
            : p
        )
      );

      if (before) {
        addMovementEntry({
          action: 'Editar producto',
          productId: before.id,
          nameBefore: before.name,
          nameAfter: name,
          skuBefore: before.sku,
          skuAfter: sku,
          stockBefore: before.stock,
          stockAfter: stock,
          minStockBefore: before.minStock,
          minStockAfter: minStock,
          priceBefore: before.price,
          priceAfter: price
        });
      }

      setEditingProductId(null);
    } else {
      const product = {
        id: Date.now().toString(),
        name,
        sku,
        category: newProduct.category.trim() || 'Sin categoría',
        stock,
        minStock,
        price,
        status
      };

      setProducts((prev) => [product, ...prev]);

      addMovementEntry({
        action: 'Crear producto',
        productId: product.id,
        nameAfter: name,
        skuAfter: sku,
        stockAfter: stock,
        minStockAfter: minStock,
        priceAfter: price
      });
    }

    setIsAddModalOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-[#0f172a] transition-all duration-300 ease-in-out flex flex-col`}>
        <div className="p-6 flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Box className="text-white" size={24} />
          </div>
          {isSidebarOpen && (
            <span className="text-xl font-bold text-white tracking-tight">
              Inventory<span className="text-blue-500 underline decoration-2 underline-offset-4">Manager</span>
            </span>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-2 mt-4">
          <SidebarItem id="dashboard" icon={LayoutDashboard} label="Panel de Control" />
          <SidebarItem id="inventory" icon={Package} label="Inventario" />
          <SidebarItem id="movements" icon={TrendingUp} label="Movimientos" />
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          {isSidebarOpen && (
            <div className="px-4 py-2 mb-2 bg-slate-800/50 rounded-lg">
              <p className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Estado Sistema</p>
              <div className="flex items-center mt-1 space-x-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-slate-300">Sincronizado</span>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex justify-center p-2 text-slate-500 hover:text-white transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center bg-slate-100 px-4 py-2 rounded-xl w-96 group focus-within:ring-2 ring-blue-500/20 transition-all">
            <Search className="text-slate-400 group-focus-within:text-blue-500" size={18} />
            <input
              type="text"
              placeholder="Buscar por SKU, nombre..."
              className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-6">
            <div className="relative cursor-pointer text-slate-500 hover:text-blue-600 transition-colors">
              <Bell size={22} />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">
                3
              </span>
            </div>

            <div className="flex items-center space-x-3 border-l pl-6 border-slate-200">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800 leading-none">Pedro Hernández</p>
                <p className="text-xs text-slate-500 mt-1">Administrador</p>
              </div>
              <div className="w-10 h-10 bg-slate-200 rounded-full border-2 border-white shadow-sm overflow-hidden ring-2 ring-slate-100">
                <div className="w-full h-full flex items-center justify-center text-xl" aria-label="Perfil de Pedro Hernández">
                  🧑‍💼
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Valor Total"
                  value={`$${stats.totalValue.toLocaleString()}`}
                  icon={DollarSign}
                  color="text-blue-600"
                  bg="bg-blue-50"
                />
                <StatCard title="Items Totales" value={stats.totalItems} icon={Package} color="text-indigo-600" bg="bg-indigo-50" />
                <StatCard
                  title="Stock Bajo"
                  value={stats.lowStockCount}
                  icon={AlertTriangle}
                  color="text-amber-600"
                  bg="bg-amber-50"
                  trend="Requiere atención"
                />
                <StatCard title="Agotados" value={stats.outOfStockCount} icon={X} color="text-red-600" bg="bg-red-50" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Alertas */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Alertas de Reposición</h3>
                    <button className="text-blue-600 text-sm font-semibold hover:underline">Ver todo</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {products
                      .filter((p) => p.stock <= p.minStock)
                      .map((p) => (
                        <div key={p.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className={`p-2 rounded-lg ${p.stock === 0 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                              <AlertTriangle size={20} />
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-slate-800">{p.name}</p>
                              <p className="text-xs text-slate-500">
                                SKU: {p.sku} • Stock: <span className="font-bold text-slate-700">{p.stock}</span> / {p.minStock}
                              </p>
                            </div>
                          </div>
                          <button className="px-4 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-colors">
                            Solicitar Pedido
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Historial rápido */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h3 className="font-bold text-slate-800 mb-6">Actividad Reciente</h3>
                  <div className="space-y-4">
                    {movements.length === 0 && (
                      <p className="text-xs text-slate-400 italic">Aún no hay movimientos registrados.</p>
                    )}
                    {movements.slice(0, 5).map((m) => {
                      const date = new Date(m.timestamp);
                      const timeLabel = isNaN(date.getTime())
                        ? ''
                        : date.toLocaleString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          });

                      const iconConfig =
                        m.action === 'Crear producto'
                          ? { bg: 'bg-emerald-100 text-emerald-600', icon: <ArrowDownLeft size={16} /> }
                          : m.action === 'Eliminar producto'
                          ? { bg: 'bg-red-100 text-red-600', icon: <ArrowUpRight size={16} /> }
                          : { bg: 'bg-blue-100 text-blue-600', icon: <ArrowUpRight size={16} /> };

                      return (
                        <div key={m.id} className="flex space-x-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconConfig.bg}`}>
                            {iconConfig.icon}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-800">{m.action}</p>
                            <p className="text-xs text-slate-500">
                              {m.nameAfter || m.nameBefore}
                              {m.skuAfter || m.skuBefore ? ` • ${m.skuAfter || m.skuBefore}` : ''}
                            </p>
                            {timeLabel && <p className="text-[11px] text-slate-400 mt-0.5">{timeLabel}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Catálogo de Productos</h2>
                  <p className="text-slate-500 text-sm mt-1">Gestión detallada de existencias en tiempo real.</p>
                </div>
                <div className="flex space-x-3 items-center">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsFilterPanelOpen((prev) => !prev)}
                      className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
                    >
                      <Filter size={18} />
                      <span>
                        Filtrar
                        {sortMode === 'quantity' && ' · Cantidad'}
                        {sortMode === 'name' && ' · Nombre'}
                      </span>
                    </button>

                    {isFilterPanelOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 z-10">
                        <div className="px-4 py-3 border-b border-slate-100">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Ordenar por</p>
                        </div>
                        <div className="py-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSortMode('quantity');
                              setIsFilterPanelOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-2 text-sm ${
                              sortMode === 'quantity'
                                ? 'bg-blue-50 text-blue-700 font-semibold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>Mayor cantidad disponible</span>
                            {sortMode === 'quantity' && <span className="text-[10px] font-bold uppercase">Activo</span>}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSortMode('name');
                              setIsFilterPanelOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-2 text-sm ${
                              sortMode === 'name' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>Nombre (A → Z)</span>
                            {sortMode === 'name' && <span className="text-[10px] font-bold uppercase">Activo</span>}
                          </button>
                        </div>
                        <div className="px-4 py-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              setSortMode('none');
                              setIsFilterPanelOpen(false);
                            }}
                            className="text-[11px] font-semibold text-slate-500 hover:text-slate-700"
                          >
                            Quitar filtro
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={openAddModal}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all"
                  >
                    <Plus size={18} />
                    <span>Añadir Producto</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Producto</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Categoría</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock Actual</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Valor Unitario</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Estado</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                              <Package size={20} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 text-sm">{p.name}</p>
                              <p className="text-xs text-slate-400">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{p.category}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-bold text-slate-800">{p.stock}</span>
                            <span className="text-xs text-slate-400">/ {p.minStock}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-800">${p.price.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() => setActionMenuForId((prev) => (prev === p.id ? null : p.id))}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            >
                              <MoreVertical size={18} />
                            </button>
                            {actionMenuForId === p.id && (
                              <div className="origin-top-right absolute right-0 mt-2 w-40 rounded-xl shadow-lg bg-white ring-1 ring-black/5 border border-slate-100 z-10">
                                <div className="py-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActionMenuForId(null);
                                      openEditModal(p);
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActionMenuForId(null);
                                      setProducts((prev) => prev.filter((prod) => prod.id !== p.id));
                                      addMovementEntry({
                                        action: 'Eliminar producto',
                                        productId: p.id,
                                        nameBefore: p.name,
                                        skuBefore: p.sku,
                                        stockBefore: p.stock,
                                        minStockBefore: p.minStock,
                                        priceBefore: p.price
                                      });
                                      if (editingProductId === p.id) {
                                        setIsAddModalOpen(false);
                                        setEditingProductId(null);
                                      }
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                  >
                                    Eliminar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'movements' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Historial de movimientos</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Diccionario completo de todas las acciones realizadas sobre el inventario.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Acción</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Producto</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Detalles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {movements.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-6 text-center text-xs text-slate-400">
                          Todavía no se ha registrado ningún movimiento.
                        </td>
                      </tr>
                    )}
                    {movements.map((m) => {
                      const date = new Date(m.timestamp);
                      const dateLabel = isNaN(date.getTime())
                        ? '-'
                        : date.toLocaleString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          });

                      const productLabel = (m.nameAfter || m.nameBefore || 'Producto desconocido') + (m.skuAfter || m.skuBefore ? ` (${m.skuAfter || m.skuBefore})` : '');

                      const details = [];
                      if (m.action === 'Crear producto') {
                        details.push(
                          `Creado con stock ${m.stockAfter ?? 0}, mínimo ${m.minStockAfter ?? 0} y precio ${m.priceAfter ?? 0} USD`
                        );
                      } else if (m.action === 'Eliminar producto') {
                        details.push('Producto eliminado del inventario');
                        if (typeof m.stockBefore === 'number') {
                          details.push(`Stock anterior: ${m.stockBefore} (mínimo ${m.minStockBefore ?? 0})`);
                        }
                      } else if (m.action === 'Editar producto') {
                        if (m.nameBefore !== m.nameAfter) {
                          details.push(`Nombre: "${m.nameBefore}" → "${m.nameAfter}"`);
                        }
                        if (m.skuBefore !== m.skuAfter) {
                          details.push(`SKU: ${m.skuBefore} → ${m.skuAfter}`);
                        }
                        if (m.stockBefore !== m.stockAfter) {
                          details.push(`Stock: ${m.stockBefore ?? 0} → ${m.stockAfter ?? 0}`);
                        }
                        if (m.minStockBefore !== m.minStockAfter) {
                          details.push(`Stock mínimo: ${m.minStockBefore ?? 0} → ${m.minStockAfter ?? 0}`);
                        }
                        if (m.priceBefore !== m.priceAfter) {
                          details.push(`Precio: ${m.priceBefore ?? 0} → ${m.priceAfter ?? 0} USD`);
                        }
                        if (details.length === 0) {
                          details.push('Sin cambios relevantes en los campos principales');
                        }
                      }

                      return (
                        <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3 text-xs text-slate-500 align-top">{dateLabel}</td>
                          <td className="px-6 py-3 text-xs font-semibold text-slate-800 align-top">{m.action}</td>
                          <td className="px-6 py-3 text-xs text-slate-700 align-top">{productLabel}</td>
                          <td className="px-6 py-3 text-xs text-slate-600 align-top">
                            {details.map((d, idx) => (
                              <div key={idx}>{d}</div>
                            ))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingProductId ? 'Editar producto' : 'Añadir nuevo producto'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {editingProductId
                    ? 'Modifica los datos del producto y guarda los cambios.'
                    : 'Completa todos los datos para registrar el producto en inventario.'}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre del producto *</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-slate-50/80"
                    value={newProduct.name}
                    onChange={(e) => handleNewProductChange('name', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">SKU *</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-slate-50/80 uppercase tracking-wide"
                    value={newProduct.sku}
                    onChange={(e) => handleNewProductChange('sku', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Categoría</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-slate-50/80"
                    value={newProduct.category}
                    onChange={(e) => handleNewProductChange('category', e.target.value)}
                    placeholder="Ej: Hardware, Networking..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Stock actual</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-slate-50/80"
                    value={newProduct.stock}
                    onChange={(e) => handleNewProductChange('stock', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Stock mínimo</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 bg-slate-50/80"
                    value={newProduct.minStock}
                    onChange={(e) => handleNewProductChange('minStock', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Precio unitario</label>
                  <div className="flex rounded-lg border border-slate-200 bg-slate-50/80 focus-within:ring-2 focus-within:ring-blue-500/40 focus-within:border-blue-500">
                    <span className="px-2.5 text-xs text-slate-500 flex items-center border-r border-slate-200 bg-slate-100">USD</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="flex-1 px-3 py-2 text-sm bg-transparent outline-none"
                      value={newProduct.price}
                      onChange={(e) => handleNewProductChange('price', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
                <p className="text-[11px] text-slate-500">
                  El estado del producto se calculará automáticamente según el stock y el stock mínimo.
                </p>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    disabled={!newProduct.name.trim() || !newProduct.sku.trim()}
                  >
                    {editingProductId ? 'Guardar cambios' : 'Guardar producto'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg, trend }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02] cursor-default">
      <div className="flex justify-between items-start">
        <div className={`${bg} ${color} p-3 rounded-xl`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className="text-[10px] font-bold px-2 py-1 bg-amber-100 text-amber-700 rounded-lg uppercase tracking-wider">
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
    </div>
  );
}

