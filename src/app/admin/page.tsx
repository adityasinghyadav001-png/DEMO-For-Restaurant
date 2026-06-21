/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  getOrders, 
  getMenu, 
  updateMenuItemStock, 
  getActiveCalls, 
  resolveWaiterCall, 
  clearTableOrders,
  MenuItem, 
  Order, 
  WaiterCall 
} from '@/lib/storage';

export default function AdminPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [calls, setCalls] = useState<WaiterCall[]>([]);
  const [activeTab, setActiveTab] = useState<'analytics' | 'tables' | 'inventory'>('analytics');

  const reloadData = () => {
    setMenu(getMenu());
    setOrders(getOrders());
    setCalls(getActiveCalls());
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      reloadData();
    }, 0);
    
    // Bind updates
    window.addEventListener('qrdine-db-update', reloadData);
    window.addEventListener('storage', reloadData);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('qrdine-db-update', reloadData);
      window.removeEventListener('storage', reloadData);
    };
  }, []);

  // Total sales (from completed orders)
  const totalSales = orders
    .filter(o => o.status === 'completed' || o.status === 'served')
    .reduce((sum, o) => sum + o.total, 0);

  // Active orders queue
  const activeOrdersCount = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;

  // Active table status list (collect all table IDs with active orders or waiter calls)
  const getTableStatus = (tableId: string) => {
    const tableOrders = orders.filter(o => o.tableId === tableId && o.status !== 'completed' && o.status !== 'cancelled');
    const tableCalls = calls.filter(c => c.tableId === tableId && c.status === 'pending');
    
    if (tableCalls.some(c => c.type === 'bill')) return { label: 'Requesting Bill', color: 'bg-rose-500/25 border-rose-500 text-rose-500' };
    if (tableCalls.length > 0) return { label: 'Assistance Needed', color: 'bg-amber-500/25 border-amber-500 text-amber-500' };
    if (tableOrders.length > 0) return { label: 'Dining / Preparing', color: 'bg-blue-500/25 border-blue-500 text-blue-500' };
    return { label: 'Vacant', color: 'bg-zinc-800 border-zinc-800 text-zinc-450' };
  };

  // Top selling items breakdown
  const getTopItems = () => {
    const counts: Record<string, { name: string; category: string; count: number; revenue: number }> = {};
    orders.forEach(order => {
      if (order.status === 'cancelled') return;
      order.items.forEach(item => {
        if (!counts[item.menuItem.id]) {
          counts[item.menuItem.id] = {
            name: item.menuItem.name,
            category: item.menuItem.category,
            count: 0,
            revenue: 0
          };
        }
        counts[item.menuItem.id].count += item.quantity;
        counts[item.menuItem.id].revenue += item.menuItem.price * item.quantity;
      });
    });

    return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 5);
  };

  const handleResolveCall = (callId: string) => {
    resolveWaiterCall(callId);
    reloadData();
  };

  const handleToggleStock = (itemId: string, isOutOfStock: boolean) => {
    updateMenuItemStock(itemId, !isOutOfStock);
    reloadData();
  };

  const handleClearTable = (tableId: string) => {
    if (confirm(`Are you sure you want to clear Table ${tableId} session? All unpaid orders will be completed.`)) {
      clearTableOrders(tableId);
      reloadData();
    }
  };

  const topItems = getTopItems();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col">
      
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <Link href="/" className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-all text-xs">
            ←
          </Link>
          <div>
            <h1 className="text-lg font-black tracking-wider text-violet-400 uppercase">
              Management Portal
            </h1>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
              L&apos;Ambroisie Control Center
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'analytics' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            📈 Stats
          </button>
          <button
            onClick={() => setActiveTab('tables')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'tables' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            📋 Tables & QR
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'inventory' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🥘 Menu Stock
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6 overflow-y-auto">
        
        {/* TAB 1: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Quick summaries cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg">
                <span className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider block">Total Revenue</span>
                <span className="text-2xl font-black text-amber-500 block mt-1">${totalSales.toFixed(2)}</span>
                <span className="text-[9px] text-zinc-500 block mt-1">From completed & served sessions</span>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg">
                <span className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider block">Tickets in Prep</span>
                <span className="text-2xl font-black text-orange-400 block mt-1">{activeOrdersCount}</span>
                <span className="text-[9px] text-zinc-500 block mt-1">Pending + preparing kitchen count</span>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg">
                <span className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider block">Active Table Calls</span>
                <span className="text-2xl font-black text-rose-400 block mt-1">{calls.length}</span>
                <span className="text-[9px] text-zinc-500 block mt-1">Guest assistance request tickets</span>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg">
                <span className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider block">Completed Orders</span>
                <span className="text-2xl font-black text-zinc-300 block mt-1">
                  {orders.filter(o => o.status === 'completed').length}
                </span>
                <span className="text-[9px] text-zinc-500 block mt-1">Lifetime total tickets completed</span>
              </div>
            </div>

            {/* Split layout: Waiter assistance calls vs top items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Waiter Calls Board */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl flex flex-col">
                <h3 className="text-sm font-bold text-zinc-200 mb-4 pb-2 border-b border-zinc-800">
                  Waiter Assistance Queue
                </h3>
                <div className="flex-1 overflow-y-auto space-y-2 max-h-[40vh] pr-1">
                  {calls.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-500 text-xs py-12">
                      <span>✓</span>
                      <p className="mt-1">All waiter calls resolved</p>
                    </div>
                  ) : (
                    calls.map(call => (
                      <div key={call.id} className="flex justify-between items-center bg-zinc-950 p-3 rounded-2xl border border-zinc-850">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-violet-400">TABLE {call.tableId}</span>
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              call.type === 'bill' 
                                ? 'bg-rose-500/10 text-rose-400' 
                                : call.type === 'water' 
                                  ? 'bg-blue-500/10 text-blue-400' 
                                  : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {call.type === 'bill' ? '💵 Request Bill' : call.type === 'water' ? '💧 Water' : '🛎️ Call Staff'}
                            </span>
                          </div>
                          <span className="text-[9px] text-zinc-500 block mt-1 font-mono">
                            {new Date(call.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        <button
                          onClick={() => handleResolveCall(call.id)}
                          className="text-[10px] font-bold bg-zinc-850 hover:bg-emerald-600 hover:text-white text-zinc-300 rounded-xl px-3 py-1.5 transition-all"
                        >
                          Resolve ✓
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Top Selling Items */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl flex flex-col">
                <h3 className="text-sm font-bold text-zinc-200 mb-4 pb-2 border-b border-zinc-800">
                  Popular Dishes
                </h3>
                <div className="flex-1 overflow-y-auto max-h-[40vh] pr-1">
                  {topItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-500 text-xs py-12">
                      <p>No orders processed yet today</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {topItems.map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950 border border-zinc-850">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-violet-400 w-5">#{index + 1}</span>
                            <div>
                              <span className="text-xs font-extrabold text-zinc-200">{item.name}</span>
                              <span className="text-[9px] text-zinc-500 block font-medium uppercase mt-0.5">{item.category}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-extrabold text-zinc-300 block">{item.count} orders</span>
                            <span className="text-[9px] text-emerald-500 font-bold block mt-0.5">+${item.revenue.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: TABLES & QR CODES */}
        {activeTab === 'tables' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(tableNum => {
              const status = getTableStatus(tableNum.toString());
              
              return (
                <div 
                  key={tableNum}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg flex flex-col items-center justify-between text-center"
                >
                  <div className="w-full flex justify-between items-center mb-3">
                    <span className="text-xs font-black text-zinc-300">Table {tableNum}</span>
                    <span className={`inline-block text-[9px] font-bold uppercase tracking-wider border rounded-full px-2 py-0.5 ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  {/* Vector QR code */}
                  <div className="my-4 p-3 bg-white rounded-2xl shadow-xl flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="h-28 w-28">
                      {/* Corner anchors */}
                      <rect x="0" y="0" width="30" height="30" fill="black"/>
                      <rect x="5" y="5" width="20" height="20" fill="white"/>
                      <rect x="10" y="10" width="10" height="10" fill="black"/>

                      <rect x="70" y="0" width="30" height="30" fill="black"/>
                      <rect x="75" y="5" width="20" height="20" fill="white"/>
                      <rect x="80" y="10" width="10" height="10" fill="black"/>

                      <rect x="0" y="70" width="30" height="30" fill="black"/>
                      <rect x="5" y="75" width="20" height="20" fill="white"/>
                      <rect x="10" y="80" width="10" height="10" fill="black"/>

                      {/* Dynamic middle pattern offset per table */}
                      <rect x="40" y="0" width="10" height="20" fill="black"/>
                      <rect x="40" y="30" width="20" height="10" fill="black"/>
                      <rect x="0" y="40" width="20" height="10" fill="black"/>
                      <rect x="30" y="50" width="10" height="10" fill="black"/>
                      <rect x="50" y="50" width="20" height="20" fill="black"/>
                      <rect x="80" y="40" width="20" height="10" fill="black"/>
                      <rect x="80" y="80" width="10" height="10" fill="black"/>
                      <rect x="40" y="80" width="20" height="10" fill="black"/>
                      <rect x="90" y="70" width="10" height="10" fill="black"/>
                      <rect x="50" y="80" width="10" height="20" fill="black"/>
                      <rect x="70" y="60" width="10" height="10" fill="black"/>
                    </svg>
                  </div>

                  <div className="w-full space-y-2 mt-2">
                    <Link
                      href={`/table/${tableNum}`}
                      target="_blank"
                      className="w-full inline-block text-center rounded-xl bg-zinc-850 hover:bg-zinc-800 text-zinc-150 py-2 text-xs font-bold transition-all border border-zinc-800"
                    >
                      Simulate Guest Scan
                    </Link>

                    {status.label !== 'Vacant' && (
                      <button
                        onClick={() => handleClearTable(tableNum.toString())}
                        className="w-full bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-xl py-2 text-xs font-bold transition-all border border-rose-500/25"
                      >
                        Reset / Paid
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: INVENTORY STOCK CONTROL */}
        {activeTab === 'inventory' && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-200">
                Menu Item Availability
              </h3>
              <p className="text-[10px] text-zinc-500 font-bold uppercase">
                Toggling status updates dining menu instantly
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menu.map((item) => (
                <div 
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-950 border border-zinc-850"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div>
                      <span className="text-xs font-extrabold text-zinc-150 block">{item.name}</span>
                      <span className="text-[9px] text-zinc-550 block font-medium uppercase mt-0.5">{item.category} • ${item.price.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      item.isOutOfStock ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {item.isOutOfStock ? 'Sold Out' : 'In Stock'}
                    </span>
                    
                    {/* IOS-style toggle switch */}
                    <button
                      onClick={() => handleToggleStock(item.id, item.isOutOfStock)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                        !item.isOutOfStock ? 'bg-emerald-500' : 'bg-zinc-800'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                          !item.isOutOfStock ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
