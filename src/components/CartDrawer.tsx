/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { CartItem } from '@/lib/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (notes?: string) => void;
  tableId: string;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  tableId
}: CartDrawerProps) {
  const [generalNotes, setGeneralNotes] = React.useState('');

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => {
    // Compute extras total accurately:
    // Categories extras matching customization modal:
    const getExtraPrice = (extra: string) => {
      if (extra.includes('Gelato') || extra.includes('Mushrooms')) return 2.50;
      if (extra.includes('Avocado') || extra.includes('Espresso')) return 2.00;
      if (extra.includes('Sauce') || extra.includes('Honey')) return 0.75;
      return 1.50; // default/others
    };

    const extrasPrice = (item.customizations.extras || []).reduce((sum, ext) => sum + getExtraPrice(ext), 0);
    return acc + (item.menuItem.price + extrasPrice) * item.quantity;
  }, 0);

  const tax = subtotal * 0.08;
  const serviceCharge = subtotal * 0.10;
  const total = subtotal + tax + serviceCharge;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Body */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-zinc-950 animate-in slide-in-from-right duration-350">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 p-5 dark:border-zinc-900">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Your Order Table {tableId}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} added
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="text-4xl mb-3">🍽️</span>
              <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
                Your cart is empty
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mt-1">
                Browse our curated menu and add customizable dishes to start your dining experience.
              </p>
              <button
                onClick={onClose}
                className="mt-5 rounded-full bg-zinc-900 px-5 py-2 text-xs font-bold text-white hover:bg-amber-600 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-amber-400"
              >
                Back to Menu
              </button>
            </div>
          ) : (
            <>
              {/* Cart List */}
              <div className="space-y-3">
                {cartItems.map((item) => {
                  const getExtraPrice = (extra: string) => {
                    if (extra.includes('Gelato') || extra.includes('Mushrooms')) return 2.50;
                    if (extra.includes('Avocado') || extra.includes('Espresso')) return 2.00;
                    if (extra.includes('Sauce') || extra.includes('Honey')) return 0.75;
                    return 1.50;
                  };
                  const itemExtrasPrice = (item.customizations.extras || []).reduce((sum, ext) => sum + getExtraPrice(ext), 0);
                  const unitPrice = item.menuItem.price + itemExtrasPrice;

                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-2xl border border-zinc-100 p-4 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50"
                    >
                      <img
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        className="h-16 w-16 rounded-xl object-cover bg-zinc-100 dark:bg-zinc-800"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                            {item.menuItem.name}
                          </h4>
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="text-zinc-400 hover:text-rose-500"
                            aria-label="Remove item"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              stroke="currentColor"
                              className="h-4 w-4"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18 18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>
                        <p className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                          ${unitPrice.toFixed(2)}
                        </p>

                        {/* Customization Details */}
                        {(item.customizations.spiceLevel || item.customizations.extras || item.customizations.notes) && (
                          <div className="mt-2 space-y-0.5 rounded-lg bg-zinc-100/55 dark:bg-zinc-800/40 p-2 text-[10px] text-zinc-500 dark:text-zinc-400">
                            {item.customizations.spiceLevel && (
                              <div>Spice: <span className="font-semibold">{item.customizations.spiceLevel}</span></div>
                            )}
                            {item.customizations.extras && (
                              <div>Add-ons: <span className="font-semibold">{item.customizations.extras.join(', ')}</span></div>
                            )}
                            {item.customizations.notes && (
                              <div className="italic">Note: &quot;{item.customizations.notes}&quot;</div>
                            )}
                          </div>
                        )}

                        {/* Quantity Controls */}
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            －
                          </button>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            ＋
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <hr className="border-zinc-100 dark:border-zinc-900" />

              {/* Kitchen Instructions */}
              <div>
                <label className="text-xs font-bold text-zinc-850 dark:text-zinc-250 block mb-1.5">
                  Order Note / Request for Kitchen
                </label>
                <textarea
                  value={generalNotes}
                  onChange={(e) => setGeneralNotes(e.target.value)}
                  placeholder="E.g., Please bring all dishes together..."
                  rows={2}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-xs focus:border-amber-500 focus:ring-amber-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer with Calculations and Place Order Button */}
        {cartItems.length > 0 && (
          <div className="border-t border-zinc-100 bg-zinc-50/40 p-5 dark:border-zinc-900 dark:bg-zinc-900/10 space-y-3">
            <div className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT / Sales Tax (8%)</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Service Charge (10%)</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">${serviceCharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-zinc-900 dark:text-zinc-100 pt-1.5 border-t border-dashed border-zinc-200 dark:border-zinc-800">
                <span>Total Bill</span>
                <span className="text-amber-600 dark:text-amber-400 text-base">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                onPlaceOrder(generalNotes.trim() !== '' ? generalNotes : undefined);
                setGeneralNotes('');
              }}
              className="w-full rounded-full bg-zinc-950 py-3.5 px-6 text-center text-sm font-bold text-white shadow-xl transition-all duration-300 hover:bg-amber-650 hover:shadow-amber-500/20 active:scale-98 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400"
            >
              Send Order to Kitchen • ${total.toFixed(2)}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
