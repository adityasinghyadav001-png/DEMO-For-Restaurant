'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { getOrders, updateOrderStatus, Order, OrderStatus } from '@/lib/storage';

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [now, setNow] = useState(0);
  
  // Track order count to play chime on new orders
  const previousOrdersCount = useRef<number | null>(null);

  const reloadOrders = () => {
    const allOrders = getOrders();
    setOrders(allOrders);

    // Play synthesized notification sound if a new order has arrived
    if (previousOrdersCount.current !== null && allOrders.length > previousOrdersCount.current) {
      const activeNew = allOrders.filter(o => o.status === 'pending');
      const prevActiveNew = orders.filter(o => o.status === 'pending');
      if (activeNew.length > prevActiveNew.length) {
        playNotificationChime();
      }
    }
    previousOrdersCount.current = allOrders.length;
  };

  // Play a beautiful synthesized double-chime using Web Audio API
  const playNotificationChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      
      // Node settings
      const gainNode = audioCtx.createGain();
      gainNode.connect(audioCtx.destination);
      
      // Chime note 1 (E5)
      const osc1 = audioCtx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
      osc1.connect(gainNode);
      
      // Chime note 2 (G5)
      const osc2 = audioCtx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.12); // G5
      osc2.connect(gainNode);

      // Volume envelope
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);

      osc1.start(audioCtx.currentTime);
      osc2.start(audioCtx.currentTime + 0.12);

      osc1.stop(audioCtx.currentTime + 0.6);
      osc2.stop(audioCtx.currentTime + 0.6);
    } catch (e) {
      console.log('Audio Context error (usually blocked until user interaction):', e);
    }
  };

  useEffect(() => {
    const initTimer = setTimeout(() => {
      reloadOrders();
      setNow(Date.now());
    }, 0);

    // Event listeners for localStorage updates
    window.addEventListener('qrdine-db-update', reloadOrders);
    window.addEventListener('storage', reloadOrders);

    // Timer tick every 10 seconds to refresh elapsed time labels
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 10000);

    return () => {
      clearTimeout(initTimer);
      window.removeEventListener('qrdine-db-update', reloadOrders);
      window.removeEventListener('storage', reloadOrders);
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  // Status transitions
  const handleUpdateStatus = (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus = currentStatus;
    if (currentStatus === 'pending') nextStatus = 'preparing';
    else if (currentStatus === 'preparing') nextStatus = 'ready';
    else if (currentStatus === 'ready') nextStatus = 'served';
    else if (currentStatus === 'served') nextStatus = 'completed';

    updateOrderStatus(orderId, nextStatus);
    reloadOrders();
  };

  const handleCancelOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'cancelled');
    reloadOrders();
  };

  // Helper to format duration elapsed
  const getElapsedLabel = (timestamp: number) => {
    const diffMs = now - timestamp;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    return `${diffMins}m ago`;
  };

  // Helper to format items with customizations
  const renderItemDetails = (items: Order['items']) => {
    return items.map(item => {
      const parts: string[] = [];
      if (item.customizations.spiceLevel) parts.push(`🌶️ ${item.customizations.spiceLevel}`);
      if (item.customizations.extras) parts.push(`+ ${item.customizations.extras.join(', ')}`);
      if (item.customizations.notes) parts.push(`"${item.customizations.notes}"`);

      return (
        <div key={item.id} className="py-1 border-b border-zinc-100/10 dark:border-zinc-800/40 last:border-0">
          <div className="flex justify-between items-start text-sm">
            <span className="font-extrabold text-zinc-800 dark:text-zinc-200">
              {item.quantity}x {item.menuItem.name}
            </span>
            <span className="text-[10px] text-zinc-400 font-medium">{item.menuItem.category}</span>
          </div>
          {parts.length > 0 && (
            <p className="text-[10px] text-zinc-550 dark:text-zinc-450 mt-0.5 bg-black/5 dark:bg-black/20 p-1.5 rounded-lg leading-relaxed font-medium">
              {parts.join(' | ')}
            </p>
          )}
        </div>
      );
    });
  };

  // Filter lists by columns
  const getOrdersByStatus = (status: OrderStatus) => {
    // Show only orders placed today/active, sorted by oldest first
    return orders
      .filter(o => o.status === status)
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  const pending = getOrdersByStatus('pending');
  const preparing = getOrdersByStatus('preparing');
  const ready = getOrdersByStatus('ready');
  const served = getOrdersByStatus('served');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col">
      {/* KDS Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <Link href="/" className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-all text-xs">
            ←
          </Link>
          <div>
            <h1 className="text-lg font-black tracking-wider text-amber-500 uppercase">
              Kitchen Display System
            </h1>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
              L&apos;Ambroisie Bistro Live Monitor
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 text-xs font-semibold">
          <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl px-3 py-1.5 text-center">
            <span className="text-zinc-500 block text-[9px] uppercase tracking-wider">Queue Size</span>
            <span className="text-amber-500 font-extrabold text-sm">
              {pending.length + preparing.length + ready.length}
            </span>
          </div>
          <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl px-3 py-1.5 text-center">
            <span className="text-zinc-500 block text-[9px] uppercase tracking-wider">Active Prep</span>
            <span className="text-orange-400 font-extrabold text-sm">{preparing.length}</span>
          </div>
        </div>
      </header>

      {/* Board columns */}
      <main className="flex-1 overflow-x-auto p-6 flex gap-6 min-h-0 select-none">
        
        {/* COLUMN 1: PENDING */}
        <div className="flex-1 min-w-[280px] max-w-[350px] bg-zinc-900/50 border border-zinc-900 rounded-3xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-850">
            <span className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              Pending Tickets
              <span className="h-5 px-2 bg-amber-500/20 text-amber-400 rounded-full text-xs font-bold flex items-center justify-center">
                {pending.length}
              </span>
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {pending.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 text-xs py-12">
                <span>💤</span>
                <p className="mt-1">No pending orders</p>
              </div>
            ) : (
              pending.map(order => (
                <div key={order.id} className="bg-zinc-900 rounded-2xl border border-amber-500/20 p-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-zinc-800">
                      <span className="text-xs font-black text-amber-500">TABLE {order.tableId}</span>
                      <span className="text-[10px] text-zinc-400 font-mono">{getElapsedLabel(order.timestamp)}</span>
                    </div>
                    <div className="space-y-1.5 mb-4">
                      {renderItemDetails(order.items)}
                    </div>
                    {order.notes && (
                      <p className="text-[10px] text-orange-400 bg-orange-500/10 border border-orange-500/20 p-2 rounded-xl italic mb-4">
                        Note: &quot;{order.notes}&quot;
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-zinc-800">
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      className="px-3 py-2 rounded-xl border border-zinc-800 text-rose-500 hover:bg-rose-500/10 text-xs font-bold transition-all"
                    >
                      Deny
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(order.id, order.status)}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold rounded-xl py-2 px-3 transition-all"
                    >
                      Accept & Cook →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUMN 2: PREPARING */}
        <div className="flex-1 min-w-[280px] max-w-[350px] bg-zinc-900/50 border border-zinc-900 rounded-3xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-850">
            <span className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              Preparing
              <span className="h-5 px-2 bg-orange-500/20 text-orange-400 rounded-full text-xs font-bold flex items-center justify-center">
                {preparing.length}
              </span>
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {preparing.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 text-xs py-12">
                <span>🍳</span>
                <p className="mt-1">Nothing cooking right now</p>
              </div>
            ) : (
              preparing.map(order => (
                <div key={order.id} className="bg-zinc-900 rounded-2xl border border-orange-500/20 p-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-zinc-800">
                      <span className="text-xs font-black text-orange-400">TABLE {order.tableId}</span>
                      <span className="text-[10px] text-zinc-400 font-mono">{getElapsedLabel(order.timestamp)}</span>
                    </div>
                    <div className="space-y-1.5 mb-4">
                      {renderItemDetails(order.items)}
                    </div>
                    {order.notes && (
                      <p className="text-[10px] text-orange-400 bg-orange-500/10 border border-orange-500/20 p-2 rounded-xl italic mb-4">
                        Note: &quot;{order.notes}&quot;
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleUpdateStatus(order.id, order.status)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-black text-xs font-bold rounded-xl py-2 px-3 transition-all pt-2"
                  >
                    Mark Ready to Serve ✓
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUMN 3: READY TO SERVE */}
        <div className="flex-1 min-w-[280px] max-w-[350px] bg-zinc-900/50 border border-zinc-900 rounded-3xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-850">
            <span className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              Ready to Serve
              <span className="h-5 px-2 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold flex items-center justify-center">
                {ready.length}
              </span>
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {ready.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 text-xs py-12">
                <span>🛎️</span>
                <p className="mt-1">All caught up!</p>
              </div>
            ) : (
              ready.map(order => (
                <div key={order.id} className="bg-zinc-900 rounded-2xl border border-emerald-500/20 p-4 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-zinc-800">
                      <span className="text-xs font-black text-emerald-400">TABLE {order.tableId}</span>
                      <span className="text-[10px] text-zinc-400 font-mono">{getElapsedLabel(order.timestamp)}</span>
                    </div>
                    <div className="space-y-1.5 mb-4">
                      {renderItemDetails(order.items)}
                    </div>
                  </div>
                  <button
                    onClick={() => handleUpdateStatus(order.id, order.status)}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl py-2 px-3 transition-all pt-2"
                  >
                    Confirm Served 🍽️
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUMN 4: RECENTLY SERVED */}
        <div className="flex-1 min-w-[280px] max-w-[350px] bg-zinc-900/50 border border-zinc-900 rounded-3xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-850">
            <span className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              Recent History
              <span className="h-5 px-2 bg-zinc-800 text-zinc-400 rounded-full text-xs font-bold flex items-center justify-center">
                {served.length}
              </span>
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {served.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-zinc-650 text-xs py-12">
                <span>📜</span>
                <p className="mt-1">History is empty</p>
              </div>
            ) : (
              served.map(order => (
                <div key={order.id} className="bg-zinc-905 rounded-2xl border border-zinc-800 p-4 opacity-55 hover:opacity-100 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-zinc-800">
                      <span className="text-xs font-black text-zinc-400">TABLE {order.tableId}</span>
                      <span className="text-[10px] text-zinc-550 font-mono">ID: #{order.id}</span>
                    </div>
                    <div className="space-y-1 text-xs text-zinc-350">
                      {order.items.map(item => (
                        <div key={item.id}>
                          {item.quantity}x {item.menuItem.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-[10px] text-emerald-500 font-bold mt-3 text-right">
                    ✓ Served Successfully
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
