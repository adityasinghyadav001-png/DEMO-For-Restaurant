'use client';

import React from 'react';
import { Order, OrderStatus, WaiterCall } from '../lib/storage';

interface OrderTrackerProps {
  orders: Order[];
  activeCalls: WaiterCall[];
  onRequestService: (type: 'water' | 'service' | 'bill') => void;
  onRequestBill: () => void;
}

export default function OrderTracker({
  orders,
  activeCalls,
  onRequestService,
  onRequestBill
}: OrderTrackerProps) {
  
  const getStatusStep = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return 1;
      case 'preparing': return 2;
      case 'ready': return 3;
      case 'served': return 4;
      default: return 0;
    }
  };

  const getStatusDetails = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return { title: 'Order Sent', desc: 'Awaiting kitchen acceptance', color: 'text-amber-500 bg-amber-500' };
      case 'preparing':
        return { title: 'Preparing', desc: 'Chef is crafting your meal', color: 'text-orange-500 bg-orange-500' };
      case 'ready':
        return { title: 'Ready to Serve', desc: 'Runner is bringing your order', color: 'text-emerald-500 bg-emerald-500' };
      case 'served':
        return { title: 'Served', desc: 'Enjoy your meal!', color: 'text-zinc-600 bg-zinc-600' };
      case 'completed':
        return { title: 'Completed', desc: 'Dining session completed', color: 'text-zinc-400 bg-zinc-400' };
      case 'cancelled':
        return { title: 'Cancelled', desc: 'Order was cancelled', color: 'text-rose-500 bg-rose-500' };
      default:
        return { title: 'Unknown', desc: 'Processing...', color: 'text-zinc-400 bg-zinc-400' };
    }
  };

  // Filter out completed or cancelled orders for active tracking
  const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');

  // Check if there is an active waiter call of a certain type
  const isCallActive = (type: 'water' | 'service' | 'bill') => {
    return activeCalls.some(c => c.type === type && c.status === 'pending');
  };

  return (
    <div className="space-y-6">
      
      {/* Table Service Shortcuts */}
      <div className="rounded-3xl border border-zinc-100 bg-white/70 p-5 backdrop-blur-md dark:border-zinc-900 dark:bg-zinc-900/70">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-150 mb-3">
          Table Assistance
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {/* Call Water */}
          <button
            onClick={() => !isCallActive('water') && onRequestService('water')}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
              isCallActive('water')
                ? 'border-emerald-500 bg-emerald-50/50 text-emerald-600 dark:bg-emerald-950/20'
                : 'border-zinc-100 bg-zinc-50/50 text-zinc-650 hover:border-amber-250 dark:border-zinc-850 dark:bg-zinc-900/50 dark:text-zinc-350'
            }`}
          >
            <span className="text-xl mb-1">{isCallActive('water') ? '⌛' : '💧'}</span>
            <span className="text-[10px] font-bold tracking-wide">
              {isCallActive('water') ? 'Request Sent' : 'Request Water'}
            </span>
          </button>

          {/* Call Service */}
          <button
            onClick={() => !isCallActive('service') && onRequestService('service')}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
              isCallActive('service')
                ? 'border-emerald-500 bg-emerald-50/50 text-emerald-600 dark:bg-emerald-950/20'
                : 'border-zinc-100 bg-zinc-50/50 text-zinc-650 hover:border-amber-250 dark:border-zinc-850 dark:bg-zinc-900/50 dark:text-zinc-350'
            }`}
          >
            <span className="text-xl mb-1">{isCallActive('service') ? '⌛' : '🛎️'}</span>
            <span className="text-[10px] font-bold tracking-wide">
              {isCallActive('service') ? 'Staff Notified' : 'Call Waiter'}
            </span>
          </button>

          {/* Request Bill */}
          <button
            onClick={() => {
              if (!isCallActive('bill')) {
                onRequestService('bill');
                onRequestBill();
              }
            }}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
              isCallActive('bill')
                ? 'border-emerald-500 bg-emerald-50/50 text-emerald-600 dark:bg-emerald-950/20'
                : 'border-zinc-150 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:border-zinc-850 dark:bg-amber-950/20 dark:text-amber-400'
            }`}
          >
            <span className="text-xl mb-1">{isCallActive('bill') ? '⌛' : '💵'}</span>
            <span className="text-[10px] font-bold tracking-wide">
              {isCallActive('bill') ? 'Bill Loading...' : 'Request Bill'}
            </span>
          </button>
        </div>
      </div>

      {/* Active Orders Tracker */}
      {activeOrders.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-150">
            Active Orders
          </h3>
          
          {activeOrders.map((order) => {
            const step = getStatusStep(order.status);
            const details = getStatusDetails(order.status);
            
            return (
              <div
                key={order.id}
                className="rounded-3xl border border-zinc-100 bg-white/70 p-5 backdrop-blur-md dark:border-zinc-900 dark:bg-zinc-900/70"
              >
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                      ID: #{order.id.toUpperCase()}
                    </span>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-105">
                      {order.items.map(i => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${details.color.replace('bg-', 'bg-opacity-15 bg-')} ${details.color.split(' ')[0]}`}>
                      {details.title}
                    </span>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Status Timeline Bar */}
                <div className="relative flex items-center justify-between mt-6 px-1">
                  {/* Progress Line */}
                  <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 bg-zinc-100 dark:bg-zinc-800 -z-10" />
                  <div 
                    className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-amber-500 transition-all duration-550 -z-10"
                    style={{ width: `${((step - 1) / 3) * 100}%` }}
                  />

                  {/* Stage Milestones */}
                  {['Placed', 'Preparing', 'Ready', 'Served'].map((label, idx) => {
                    const currentIdx = idx + 1;
                    const isPassed = step >= currentIdx;
                    const isActive = step === currentIdx;
                    
                    return (
                      <div key={label} className="flex flex-col items-center">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-all duration-300 ${
                            isPassed 
                              ? 'border-amber-500 bg-amber-500 text-white' 
                              : 'border-zinc-200 bg-white text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500'
                          } ${isActive ? 'scale-110 ring-4 ring-amber-500/20' : ''}`}
                        >
                          {isPassed ? '✓' : currentIdx}
                        </div>
                        <span className={`text-[10px] mt-1.5 font-semibold tracking-wide ${
                          isActive ? 'text-amber-600 dark:text-amber-400 font-extrabold' : isPassed ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-400 dark:text-zinc-500'
                        }`}>
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                
                <p className="mt-4 text-[10px] text-center text-zinc-400 dark:text-zinc-500 italic">
                  {details.desc}
                </p>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
