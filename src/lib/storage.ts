export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'Appetizers' | 'Mains' | 'Desserts' | 'Drinks';
  tags: ('Veg' | 'Vegan' | 'Gluten-Free' | 'Spicy' | 'Chef Spec')[];
  isOutOfStock: boolean;
}

export interface CartItem {
  id: string; // unique cart item id (to support adding same menu item with different customizations)
  menuItem: MenuItem;
  quantity: number;
  customizations: {
    spiceLevel?: 'Mild' | 'Medium' | 'Hot';
    extras?: string[];
    notes?: string;
  };
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  tableId: string;
  items: CartItem[];
  status: OrderStatus;
  timestamp: number;
  total: number;
  notes?: string;
}

export interface WaiterCall {
  id: string;
  tableId: string;
  type: 'water' | 'service' | 'bill';
  status: 'pending' | 'resolved';
  timestamp: number;
}

const DEFAULT_MENU: MenuItem[] = [
  // Appetizers
  {
    id: 'app-1',
    name: 'Crispy Calamari',
    description: 'Tender calamari rings dusted in seasoned flour, flash-fried, served with roasted garlic aioli and fresh lemon.',
    price: 14.50,
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
    category: 'Appetizers',
    tags: ['Chef Spec'],
    isOutOfStock: false
  },
  {
    id: 'app-2',
    name: 'Burrata Bruschetta',
    description: 'Creamy Italian burrata, heirloom cherry tomatoes, fresh basil, and aged balsamic glaze on toasted sourdough.',
    price: 12.00,
    image: 'https://images.unsplash.com/photo-1572656631137-7935297eff55?auto=format&fit=crop&w=600&q=80',
    category: 'Appetizers',
    tags: ['Veg'],
    isOutOfStock: false
  },
  {
    id: 'app-3',
    name: 'Truffle Parmesan Fries',
    description: 'Double-cooked russet fries tossed in pure black truffle oil, freshly grated parmesan cheese, and fine herbs.',
    price: 9.50,
    image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80',
    category: 'Appetizers',
    tags: ['Veg', 'Gluten-Free'],
    isOutOfStock: false
  },
  // Mains
  {
    id: 'main-1',
    name: 'Pan-Seared Atlantic Salmon',
    description: 'Crispy-skinned salmon fillet served over a bed of grilled asparagus and citrus-infused saffron risotto.',
    price: 28.00,
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80',
    category: 'Mains',
    tags: ['Gluten-Free', 'Chef Spec'],
    isOutOfStock: false
  },
  {
    id: 'main-2',
    name: 'Spicy Wild Mushroom Pasta',
    description: 'Fresh fettuccine tossed with sautéed shiitake and cremini mushrooms, truffle butter, red pepper flakes, and pecorino romano.',
    price: 22.50,
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80',
    category: 'Mains',
    tags: ['Veg', 'Spicy'],
    isOutOfStock: false
  },
  {
    id: 'main-3',
    name: 'Signature Wagyu Burger',
    description: '8oz premium Wagyu beef patty, caramelized onions, smoked gouda, truffle mayo, and rocket on a toasted brioche bun.',
    price: 24.00,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    category: 'Mains',
    tags: [],
    isOutOfStock: false
  },
  {
    id: 'main-4',
    name: 'Cauliflower Steak Harissa',
    description: 'Charred spice-rubbed cauliflower steak, chickpea purée, herb chimichurri, and toasted pine nuts.',
    price: 19.50,
    image: 'https://images.unsplash.com/photo-1624462966581-bc6d768cbce5?auto=format&fit=crop&w=600&q=80',
    category: 'Mains',
    tags: ['Veg', 'Vegan', 'Gluten-Free', 'Spicy'],
    isOutOfStock: false
  },
  // Desserts
  {
    id: 'des-1',
    name: 'Warm Chocolate Lava Cake',
    description: 'Rich dark chocolate cake with a molten liquid center, served with a scoop of Madagascar vanilla bean gelato.',
    price: 11.00,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    category: 'Desserts',
    tags: ['Veg'],
    isOutOfStock: false
  },
  {
    id: 'des-2',
    name: 'Matcha Tiramisu',
    description: 'Layered ladyfingers soaked in premium green tea matcha, light mascarpone sabayon, dusted with matcha powder.',
    price: 10.50,
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
    category: 'Desserts',
    tags: ['Veg', 'Chef Spec'],
    isOutOfStock: false
  },
  // Drinks
  {
    id: 'drk-1',
    name: 'Smoked Espresso Martini Mocktail',
    description: 'Chilled freshly brewed espresso, non-alcoholic coffee liqueur syrup, shaken with ice, served with applewood smoke.',
    price: 9.00,
    image: 'https://images.unsplash.com/photo-1545696913-b39cd253b1af?auto=format&fit=crop&w=600&q=80',
    category: 'Drinks',
    tags: ['Veg', 'Vegan', 'Gluten-Free'],
    isOutOfStock: false
  },
  {
    id: 'drk-2',
    name: 'Hibiscus Rose Iced Tea',
    description: 'Steeped organic hibiscus petals, rosewater, cold-pressed lemon juice, lightly sweetened with agave nectar.',
    price: 7.50,
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80',
    category: 'Drinks',
    tags: ['Veg', 'Vegan', 'Gluten-Free'],
    isOutOfStock: false
  }
];

const KEYS = {
  MENU: 'qrdine_menu',
  ORDERS: 'qrdine_orders',
  CALLS: 'qrdine_calls'
};

// Dispatch a custom event to notify components in the same tab
const notifyUpdate = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('qrdine-db-update'));
  }
};

export const initializeDB = () => {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem(KEYS.MENU)) {
    localStorage.setItem(KEYS.MENU, JSON.stringify(DEFAULT_MENU));
  }
  if (!localStorage.getItem(KEYS.ORDERS)) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(KEYS.CALLS)) {
    localStorage.setItem(KEYS.CALLS, JSON.stringify([]));
  }
  notifyUpdate();
};

// Menu helper functions
export const getMenu = (): MenuItem[] => {
  if (typeof window === 'undefined') return DEFAULT_MENU;
  const menuStr = localStorage.getItem(KEYS.MENU);
  if (!menuStr) {
    initializeDB();
    return DEFAULT_MENU;
  }
  try {
    return JSON.parse(menuStr);
  } catch {
    return DEFAULT_MENU;
  }
};

export const updateMenuItemStock = (id: string, isOutOfStock: boolean) => {
  if (typeof window === 'undefined') return;
  const menu = getMenu();
  const updatedMenu = menu.map(item => 
    item.id === id ? { ...item, isOutOfStock } : item
  );
  localStorage.setItem(KEYS.MENU, JSON.stringify(updatedMenu));
  notifyUpdate();
};

// Order helper functions
export const getOrders = (): Order[] => {
  if (typeof window === 'undefined') return [];
  const ordersStr = localStorage.getItem(KEYS.ORDERS);
  if (!ordersStr) return [];
  try {
    return JSON.parse(ordersStr);
  } catch {
    return [];
  }
};

export const getOrdersByTable = (tableId: string): Order[] => {
  return getOrders().filter(o => o.tableId === tableId);
};

export const placeOrder = (tableId: string, items: CartItem[], notes?: string): Order => {
  if (typeof window === 'undefined') {
    throw new Error('Local storage not available');
  }
  const orders = getOrders();

  const getExtraPrice = (extra: string) => {
    if (extra.includes('Gelato') || extra.includes('Mushrooms')) return 2.50;
    if (extra.includes('Avocado') || extra.includes('Espresso')) return 2.00;
    if (extra.includes('Sauce') || extra.includes('Honey')) return 0.75;
    return 1.50;
  };

  const subtotal = items.reduce((acc, item) => {
    const extrasPrice = (item.customizations.extras || []).reduce((sum, ext) => sum + getExtraPrice(ext), 0);
    return acc + (item.menuItem.price + extrasPrice) * item.quantity;
  }, 0);

  const tax = subtotal * 0.08;
  const serviceCharge = subtotal * 0.10;
  const total = subtotal + tax + serviceCharge;

  const newOrder: Order = {
    id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
    tableId,
    items,
    status: 'pending',
    timestamp: Date.now(),
    total: parseFloat(total.toFixed(2)),
    notes
  };

  orders.push(newOrder);
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  notifyUpdate();
  return newOrder;
};

export const updateOrderStatus = (orderId: string, status: OrderStatus) => {
  if (typeof window === 'undefined') return;
  const orders = getOrders();
  const updatedOrders = orders.map(o => 
    o.id === orderId ? { ...o, status } : o
  );
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(updatedOrders));
  notifyUpdate();
};

// Clean/complete orders for a table (when paid)
export const clearTableOrders = (tableId: string) => {
  if (typeof window === 'undefined') return;
  const orders = getOrders();
  // We mark the orders as completed instead of deleting them completely, so we retain analytics history.
  // Except we exclude them from the active list for the table.
  const updatedOrders = orders.map(o => 
    (o.tableId === tableId && o.status !== 'completed' && o.status !== 'cancelled')
      ? { ...o, status: 'completed' as OrderStatus }
      : o
  );
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(updatedOrders));
  
  // Also resolve all waiter calls for this table
  const calls = getWaiterCalls();
  const updatedCalls = calls.map(c => 
    c.tableId === tableId ? { ...c, status: 'resolved' as const } : c
  );
  localStorage.setItem(KEYS.CALLS, JSON.stringify(updatedCalls));
  
  notifyUpdate();
};

// Waiter Call helper functions
export const getWaiterCalls = (): WaiterCall[] => {
  if (typeof window === 'undefined') return [];
  const callsStr = localStorage.getItem(KEYS.CALLS);
  if (!callsStr) return [];
  try {
    return JSON.parse(callsStr);
  } catch {
    return [];
  }
};

export const getActiveCalls = (): WaiterCall[] => {
  return getWaiterCalls().filter(c => c.status === 'pending');
};

export const callWaiter = (tableId: string, type: 'water' | 'service' | 'bill'): WaiterCall => {
  if (typeof window === 'undefined') {
    throw new Error('Local storage not available');
  }
  const calls = getWaiterCalls();
  const newCall: WaiterCall = {
    id: `call-${Math.floor(1000 + Math.random() * 9000)}`,
    tableId,
    type,
    status: 'pending',
    timestamp: Date.now()
  };
  calls.push(newCall);
  localStorage.setItem(KEYS.CALLS, JSON.stringify(calls));
  notifyUpdate();
  return newCall;
};

export const resolveWaiterCall = (callId: string) => {
  if (typeof window === 'undefined') return;
  const calls = getWaiterCalls();
  const updatedCalls = calls.map(c => 
    c.id === callId ? { ...c, status: 'resolved' as const } : c
  );
  localStorage.setItem(KEYS.CALLS, JSON.stringify(updatedCalls));
  notifyUpdate();
};
