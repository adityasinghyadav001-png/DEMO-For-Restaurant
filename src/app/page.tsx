'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { initializeDB } from '@/lib/storage';

export default function Home() {
  const router = useRouter();
  const [selectedTable, setSelectedTable] = useState('3');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerPulse, setScannerPulse] = useState(true);

  useEffect(() => {
    // Populate default database entries if not present
    initializeDB();

    // Toggle camera animation effect
    const interval = setInterval(() => {
      setScannerPulse(p => !p);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateScan = () => {
    if (!selectedTable) return;
    router.push(`/table/${selectedTable}`);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-zinc-950 via-zinc-900 to-black text-zinc-100 flex flex-col items-center justify-center p-4">
      {/* Background Decorative Glow */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 h-[350px] w-[350px] rounded-full bg-amber-500/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-20 left-1/3 h-[250px] w-[250px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

      <main className="w-full max-w-4xl flex flex-col items-center z-10 py-12">
        {/* Logo and Tagline */}
        <div className="text-center mb-12">
          <div className="inline-block rounded-full bg-amber-500/10 border border-amber-500/30 px-4 py-1 text-xs font-bold text-amber-400 uppercase tracking-widest mb-3">
            ★ Next-Gen Restaurant Tech
          </div>
          <h1 className="text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-250 to-amber-500">
            Q r D i n e
          </h1>
          <p className="mt-3 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            Premium QR-code menu, instant tableside ordering, and synchronized kitchen flow.
          </p>
        </div>

        {/* Roles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-4">
          
          {/* Card 1: Guest Menu simulator */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/55 p-6 flex flex-col justify-between backdrop-blur-md hover:border-amber-500/40 transition-all duration-300">
            <div>
              <div className="h-10 w-10 rounded-2xl bg-amber-500/15 flex items-center justify-center text-lg mb-4 text-amber-400">
                🍽️
              </div>
              <h3 className="text-lg font-bold text-zinc-100">Dine-in Guest</h3>
              <p className="text-xs text-zinc-450 mt-1.5 leading-relaxed">
                Scan a table&apos;s QR code to view the menu, place orders, and pay from your mobile device.
              </p>

              {/* Mock QR Scanner widget */}
              <div className="mt-6 p-4 rounded-2xl bg-black/40 border border-zinc-850">
                {!isScannerOpen ? (
                  <button
                    onClick={() => setIsScannerOpen(true)}
                    className="w-full py-2.5 rounded-xl border border-dashed border-zinc-700 hover:border-amber-400/50 text-xs font-bold text-zinc-350 hover:text-amber-400 flex items-center justify-center gap-2 transition-all"
                  >
                    <span>📷</span> Simulate QR Scan
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="relative h-28 rounded-xl bg-zinc-950 overflow-hidden flex items-center justify-center border border-zinc-800">
                      {/* Scan laser line */}
                      <div 
                        className={`absolute left-0 right-0 h-0.5 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)] transition-all duration-1000`}
                        style={{ top: scannerPulse ? '10%' : '90%' }}
                      />
                      <span className="text-[10px] font-semibold text-zinc-500 tracking-wider">
                        AIMING CAMERA AT TABLE QR
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-zinc-500 block mb-1">
                          SELECT TABLE:
                        </label>
                        <select
                          value={selectedTable}
                          onChange={(e) => setSelectedTable(e.target.value)}
                          className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2 text-xs font-bold text-zinc-150 focus:border-amber-500 focus:ring-0"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                            <option key={num} value={num}>
                              Table {num}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={handleSimulateScan}
                        className="self-end bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold rounded-xl py-2 px-4 transition-all"
                      >
                        Dine In →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {!isScannerOpen && <div className="h-6" />}
          </div>

          {/* Card 2: Kitchen dashboard */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/55 p-6 flex flex-col justify-between backdrop-blur-md hover:border-orange-500/40 transition-all duration-300">
            <div>
              <div className="h-10 w-10 rounded-2xl bg-orange-500/15 flex items-center justify-center text-lg mb-4 text-orange-400">
                👨‍🍳
              </div>
              <h3 className="text-lg font-bold text-zinc-100">Kitchen Display</h3>
              <p className="text-xs text-zinc-450 mt-1.5 leading-relaxed">
                Live dashboard for chefs and kitchen crew. Accept incoming orders, track timers, and update ticket preparation statuses.
              </p>
            </div>
            <div className="mt-8">
              <Link
                href="/kitchen"
                className="w-full inline-block rounded-full bg-orange-500 hover:bg-orange-600 text-black py-3 px-6 text-center text-xs font-bold shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 transition-all"
              >
                Launch Kitchen Board
              </Link>
            </div>
          </div>

          {/* Card 3: Admin panel */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/55 p-6 flex flex-col justify-between backdrop-blur-md hover:border-violet-500/40 transition-all duration-300">
            <div>
              <div className="h-10 w-10 rounded-2xl bg-violet-500/15 flex items-center justify-center text-lg mb-4 text-violet-400">
                📊
              </div>
              <h3 className="text-lg font-bold text-zinc-100">Admin Console</h3>
              <p className="text-xs text-zinc-450 mt-1.5 leading-relaxed">
                Configure table QR codes, view simulated revenue metrics, monitor active restaurant calls, and manage menu availability.
              </p>
            </div>
            <div className="mt-8">
              <Link
                href="/admin"
                className="w-full inline-block rounded-full bg-violet-600 hover:bg-violet-700 text-white py-3 px-6 text-center text-xs font-bold shadow-lg shadow-violet-600/10 hover:shadow-violet-600/20 transition-all"
              >
                Access Admin panel
              </Link>
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="mt-16 text-center border-t border-zinc-900 pt-8 w-full">
          <p className="text-[10px] text-zinc-550">
            Tip: Open multiple browser tabs (e.g. Guest on Table 3 and Kitchen Display) side-by-side to witness real-time order synchronization.
          </p>
        </div>
      </main>
    </div>
  );
}
