/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem } from '@/lib/storage';

interface CustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

interface ExtraOption {
  name: string;
  price: number;
}

export default function CustomizationModal({ item, isOpen, onClose, onAddToCart }: CustomizationModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState<'Mild' | 'Medium' | 'Hot'>('Medium');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Reset states when item changes or modal opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setQuantity(1);
        setSpiceLevel('Medium');
        setSelectedExtras([]);
        setNotes('');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, item]);

  if (!isOpen) return null;

  // Define extras based on item category or tags
  const getExtrasForCategory = (category: string): ExtraOption[] => {
    switch (category) {
      case 'Appetizers':
        return [
          { name: 'Extra Sauce / Aioli', price: 0.75 },
          { name: 'Avocado Slices', price: 2.00 }
        ];
      case 'Mains':
        return [
          { name: 'Extra Cheese / Parmesan', price: 1.50 },
          { name: 'Gluten-Free Bread/Pasta', price: 1.50 },
          { name: 'Add Sautéed Mushrooms', price: 2.50 }
        ];
      case 'Desserts':
        return [
          { name: 'Extra Scoop of Gelato', price: 3.00 },
          { name: 'Warm Caramel Drizzle', price: 1.00 }
        ];
      case 'Drinks':
        return [
          { name: 'Double Shot Espresso', price: 2.00 },
          { name: 'Extra Honey/Agave', price: 0.50 }
        ];
      default:
        return [];
    }
  };

  const extrasOptions = getExtrasForCategory(item.category);

  const toggleExtra = (extraName: string) => {
    if (selectedExtras.includes(extraName)) {
      setSelectedExtras(selectedExtras.filter(e => e !== extraName));
    } else {
      setSelectedExtras([...selectedExtras, extraName]);
    }
  };

  // Calculate total price of current selections
  const calculateItemPrice = () => {
    const extrasTotal = selectedExtras.reduce((sum, extraName) => {
      const option = extrasOptions.find(o => o.name === extraName);
      return sum + (option ? option.price : 0);
    }, 0);
    return (item.price + extrasTotal) * quantity;
  };

  const handleAddToCart = () => {
    const cartItem: CartItem = {
      id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      menuItem: item,
      quantity,
      customizations: {
        spiceLevel: item.tags.includes('Spicy') ? spiceLevel : undefined,
        extras: selectedExtras.length > 0 ? selectedExtras : undefined,
        notes: notes.trim() !== '' ? notes : undefined
      }
    };
    onAddToCart(cartItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs p-0 sm:items-center sm:p-4">
      {/* Backdrop click */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-zinc-950 sm:max-w-md sm:rounded-3xl animate-in slide-in-from-bottom duration-300">
        
        {/* Pull bar for mobile */}
        <div className="mx-auto -mt-2 mb-4 h-1.5 w-12 rounded-full bg-zinc-200 dark:bg-zinc-800 sm:hidden" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          ✕
        </button>

        {/* Item Header */}
        <div className="flex gap-4 items-start">
          <img
            src={item.image}
            alt={item.name}
            className="h-20 w-20 rounded-2xl object-cover bg-zinc-100 dark:bg-zinc-900"
          />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {item.category}
            </span>
            <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
              {item.name}
            </h2>
            <p className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              ${item.price.toFixed(2)}
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {item.description}
        </p>

        <hr className="my-4 border-zinc-100 dark:border-zinc-900" />

        {/* Spice Level Section (If item is spicy) */}
        {item.tags.includes('Spicy') && (
          <div className="mb-5">
            <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-2">
              Select Spice Level
            </h4>
            <div className="flex gap-2">
              {(['Mild', 'Medium', 'Hot'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setSpiceLevel(level)}
                  className={`flex-1 rounded-xl py-2 px-3 text-sm font-semibold border transition-all ${
                    spiceLevel === level
                      ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20'
                      : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {level === 'Mild' && '🌶️ Mild'}
                  {level === 'Medium' && '🌶️🌶️ Medium'}
                  {level === 'Hot' && '🌶️🌶️🌶️ Hot!'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Custom Add-ons Section */}
        {extrasOptions.length > 0 && (
          <div className="mb-5">
            <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-2">
              Customize / Add extras
            </h4>
            <div className="space-y-2">
              {extrasOptions.map((option) => (
                <label
                  key={option.name}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedExtras.includes(option.name)
                      ? 'border-amber-500 bg-amber-500/5 dark:bg-amber-500/10'
                      : 'border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedExtras.includes(option.name)}
                      onChange={() => toggleExtra(option.name)}
                      className="rounded border-zinc-300 text-amber-600 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-850"
                    />
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {option.name}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                    +${option.price.toFixed(2)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Chef Notes Section */}
        <div className="mb-5">
          <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-2">
            Special Instructions
          </h4>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="E.g., No onions, dressing on the side..."
            rows={2}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-sm focus:border-amber-500 focus:ring-amber-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>

        <hr className="my-4 border-zinc-100 dark:border-zinc-900" />

        {/* Bottom Actions */}
        <div className="flex items-center justify-between gap-4 pt-1">
          {/* Quantity Controls */}
          <div className="flex items-center gap-1 rounded-full border border-zinc-200 p-1.5 dark:border-zinc-800">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-50 text-zinc-700 hover:bg-zinc-100 active:scale-95 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              －
            </button>
            <span className="w-8 text-center text-sm font-bold text-zinc-800 dark:text-zinc-250">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-50 text-zinc-700 hover:bg-zinc-100 active:scale-95 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              ＋
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            className="flex-1 rounded-full bg-zinc-950 py-3 px-6 text-center text-sm font-bold text-white shadow-xl transition-all duration-300 hover:bg-amber-650 hover:shadow-amber-500/20 active:scale-98 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400"
          >
            Add to Order • ${calculateItemPrice().toFixed(2)}
          </button>
        </div>

      </div>
    </div>
  );
}
