/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { MenuItem } from '@/lib/storage';

interface MenuItemCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export default function MenuItemCard({ item, onSelect }: MenuItemCardProps) {
  const getTagColor = (tag: string) => {
    switch (tag) {
      case 'Veg':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50';
      case 'Vegan':
        return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900/50';
      case 'Gluten-Free':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50';
      case 'Spicy':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50';
      case 'Chef Spec':
        return 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-400 dark:border-violet-900/50';
      default:
        return 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
    }
  };

  return (
    <div 
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-100 bg-white/70 backdrop-blur-md transition-all duration-300 hover:border-amber-200 hover:shadow-xl dark:border-zinc-850 dark:bg-zinc-900/70 ${
        item.isOutOfStock ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:-translate-y-1'
      }`}
      onClick={() => !item.isOutOfStock && onSelect(item)}
    >
      {/* Image container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Out of Stock Overlay */}
        {item.isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs">
            <span className="rounded-full bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-black shadow-lg dark:bg-zinc-900 dark:text-white">
              Sold Out
            </span>
          </div>
        )}
        
        {/* Chef Spec badge on top left */}
        {item.tags.includes('Chef Spec') && (
          <div className="absolute top-3 left-3 rounded-full bg-amber-500/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md backdrop-blur-xs">
            ★ Chef&apos;s Special
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
            {item.name}
          </h3>
          <span className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
            ${item.price.toFixed(2)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          {item.description}
        </p>

        {/* Tags and Action */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {item.tags.filter(t => t !== 'Chef Spec').map(tag => (
              <span
                key={tag}
                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide ${getTagColor(tag)}`}
              >
                {tag}
              </span>
            ))}
          </div>

          {!item.isOutOfStock && (
            <button
              className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white transition-all duration-300 group-hover:bg-amber-650 group-hover:scale-110 dark:bg-zinc-100 dark:text-zinc-900 dark:group-hover:bg-amber-400"
              aria-label={`Add ${item.name} to cart`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(item);
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="h-4 w-4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
