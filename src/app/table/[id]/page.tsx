'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { 
  getMenu, 
  getOrdersByTable, 
  getActiveCalls, 
  callWaiter, 
  placeOrder, 
  clearTableOrders,
  MenuItem, 
  CartItem, 
  Order, 
  WaiterCall 
} from '@/lib/storage';
import MenuItemCard from '@/components/MenuItemCard';
import CustomizationModal from '@/components/CustomizationModal';
import CartDrawer from '@/components/CartDrawer';
import OrderTracker from '@/components/OrderTracker';
import SplitBillModal from '@/components/SplitBillModal';

interface TablePageProps {
  params: Promise<{ id: string }>;
}

export default function TablePage({ params }: TablePageProps) {
  // Resolve params asynchronously using React 19 use()
  const { id: tableId } = use(params);

  // States
  const [activeTab, setActiveTab] = useState<'menu' | 'track'>('menu');
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeCalls, setActiveCalls] = useState<WaiterCall[]>([]);
  
  // Category & Filter states
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dietFilter, setDietFilter] = useState<'All' | 'Veg' | 'Vegan' | 'Gluten-Free' | 'Spicy'>('All');

  // Modals & Overlay states
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBillOpen, setIsBillOpen] = useState(false);

  // Fetch data and sync states
  const reloadData = () => {
    setMenu(getMenu());
    setOrders(getOrdersByTable(tableId));
    setActiveCalls(getActiveCalls().filter(c => c.tableId === tableId));
  };

  useEffect(() => {
    // Initial load deferred
    const timer = setTimeout(() => {
      reloadData();
    }, 0);

    // Listen to local modifications (same-tab)
    window.addEventListener('qrdine-db-update', reloadData);

    // Listen to cross-tab modifications
    window.addEventListener('storage', reloadData);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('qrdine-db-update', reloadData);
      window.removeEventListener('storage', reloadData);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableId]);

  // Load cart from localStorage for this specific table on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(`qrdine_cart_table_${tableId}`);
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        const timer = setTimeout(() => {
          setCart(parsed);
        }, 0);
        return () => clearTimeout(timer);
      } catch {
        const timer = setTimeout(() => {
          setCart([]);
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, [tableId]);

  // Save cart changes
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem(`qrdine_cart_table_${tableId}`, JSON.stringify(newCart));
  };

  // Cart operations
  const handleAddToCart = (item: CartItem) => {
    // Check if item with exact same customizations already exists
    const existingIndex = cart.findIndex(c => 
      c.menuItem.id === item.menuItem.id && 
      JSON.stringify(c.customizations) === JSON.stringify(item.customizations)
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += item.quantity;
      saveCart(updated);
    } else {
      saveCart([...cart, item]);
    }
  };

  const handleUpdateQuantity = (cartItemId: string, quantity: number) => {
    const updated = cart.map(c => c.id === cartItemId ? { ...c, quantity } : c);
    saveCart(updated);
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    const updated = cart.filter(c => c.id !== cartItemId);
    saveCart(updated);
  };

  const handlePlaceOrder = (notes?: string) => {
    if (cart.length === 0) return;
    placeOrder(tableId, cart, notes);
    saveCart([]); // clear cart
    setIsCartOpen(false);
    setActiveTab('track'); // switch to tracker
  };

  const handleRequestService = (type: 'water' | 'service' | 'bill') => {
    callWaiter(tableId, type);
  };

  const handlePaymentSuccess = () => {
    clearTableOrders(tableId);
    setCart([]);
    localStorage.removeItem(`qrdine_cart_table_${tableId}`);
    setIsBillOpen(false);
    setActiveTab('menu');
  };

  // Filtered menu logic
  const filteredMenu = menu.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiet = dietFilter === 'All' || item.tags.includes(dietFilter as MenuItem['tags'][number]);
    return matchesCategory && matchesSearch && matchesDiet;
  });

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black pb-28 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans">
      
      {/* Mobile Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-zinc-150 p-4 dark:bg-black/80 dark:border-zinc-900 flex items-center justify-between">
        <Link href="/" className="text-xs font-semibold text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200">
          ← Exit Dine-in
        </Link>
        <div className="text-center">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            L&apos;Ambroisie
          </h2>
          <p className="text-[10px] text-zinc-500 font-bold">TABLE {tableId}</p>
        </div>
        <div className="h-6 w-12" /> {/* spacer for center alignment */}
      </header>

      {/* Main Container */}
      <main className="max-w-xl mx-auto w-full px-4 pt-6 flex-1">
        
        {/* Tab view controller */}
        <div className="flex bg-zinc-200/50 dark:bg-zinc-900/50 p-1 rounded-2xl mb-6">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'menu'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white'
                : 'text-zinc-550 dark:text-zinc-400'
            }`}
          >
            📖 Menu
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'track'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white'
                : 'text-zinc-550 dark:text-zinc-400'
            }`}
          >
            ⌛ Track & Assist
            {activeOrdersCount > 0 && (
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </button>
        </div>

        {/* TAB 1: MENU VIEW */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            
            {/* Search and Dietary Filters */}
            <div className="space-y-3">
              {/* Search bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search dishes, desserts, drinks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-white/70 p-3.5 pl-10 text-xs font-medium focus:border-amber-500 focus:ring-amber-500 dark:border-zinc-850 dark:bg-zinc-900/70 dark:text-zinc-100 dark:placeholder-zinc-500"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400">🔍</span>
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-450 hover:text-zinc-700"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Diet preferences selector */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {(['All', 'Veg', 'Vegan', 'Gluten-Free', 'Spicy'] as const).map((diet) => (
                  <button
                    key={diet}
                    onClick={() => setDietFilter(diet)}
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold whitespace-nowrap transition-all border ${
                      dietFilter === diet
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : 'border-zinc-250 bg-white/60 text-zinc-650 dark:border-zinc-850 dark:bg-zinc-900/60 dark:text-zinc-350'
                    }`}
                  >
                    {diet === 'All' && '🍽️ All Diets'}
                    {diet === 'Veg' && '🟢 Veg'}
                    {diet === 'Vegan' && '🌱 Vegan'}
                    {diet === 'Gluten-Free' && '🌾 Gluten-Free'}
                    {diet === 'Spicy' && '🌶️ Spicy'}
                  </button>
                ))}
              </div>
            </div>

            {/* Category horizontal scrolls */}
            <div className="sticky top-[73px] z-20 -mx-4 px-4 bg-zinc-50/90 dark:bg-black/90 backdrop-blur-xs py-2 border-b border-zinc-150/40 dark:border-zinc-900/30">
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {['All', 'Appetizers', 'Mains', 'Desserts', 'Drinks'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-250'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Items Grid */}
            {filteredMenu.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-3xl">🏜️</span>
                <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-300 mt-2">No items found</h4>
                <p className="text-xs text-zinc-500 mt-1">Try tweaking your filters or search keywords.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredMenu.map(item => (
                  <MenuItemCard 
                    key={item.id} 
                    item={item} 
                    onSelect={(item) => setSelectedItem(item)} 
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TRACK & SERVICE VIEW */}
        {activeTab === 'track' && (
          <OrderTracker
            orders={orders}
            activeCalls={activeCalls}
            onRequestService={handleRequestService}
            onRequestBill={() => orders.length > 0 && setIsBillOpen(true)}
          />
        )}

      </main>

      {/* Floating Cart Panel (Bottom bar overlay) */}
      {cartItemsCount > 0 && activeTab === 'menu' && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-zinc-950 text-white rounded-full py-4 px-6 shadow-2xl flex items-center justify-between z-40 dark:bg-white dark:text-zinc-950 border border-white/10 dark:border-black/5 animate-bounce">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-black text-xs font-black">
              {cartItemsCount}
            </span>
            <div>
              <p className="text-xs font-bold">Order in progress</p>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">Review your selections</p>
            </div>
          </div>
          <button
            onClick={() => setIsCartOpen(true)}
            className="rounded-full bg-amber-500 text-black text-xs font-extrabold py-1.5 px-4 hover:bg-amber-600 transition-all"
          >
            View Cart 🛒
          </button>
        </div>
      )}

      {/* Item Customization Overlay */}
      {selectedItem && (
        <CustomizationModal
          item={selectedItem}
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Cart Drawer Overlay */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        tableId={tableId}
      />

      {/* Split Bill Calculator Overlay */}
      <SplitBillModal
        orders={orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled')}
        isOpen={isBillOpen}
        onClose={() => setIsBillOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
        tableId={tableId}
      />

    </div>
  );
}
