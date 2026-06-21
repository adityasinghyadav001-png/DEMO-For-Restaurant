'use client';

import React, { useState, useEffect } from 'react';
import { Order } from '@/lib/storage';

interface SplitBillModalProps {
  orders: Order[];
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
  tableId: string;
}

export default function SplitBillModal({
  orders,
  isOpen,
  onClose,
  onPaymentSuccess,
  tableId
}: SplitBillModalProps) {
  const [splitCount, setSplitCount] = useState(1);
  const [step, setStep] = useState<'review' | 'pay' | 'processing' | 'success'>('review');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'wallet'>('card');
  const [txnNumber, setTxnNumber] = useState('');

  useEffect(() => {
    if (step === 'success') {
      const timer = setTimeout(() => {
        setTxnNumber(`TXN-${Math.floor(100000 + Math.random() * 900000)}`);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [step]);

  if (!isOpen) return null;

  // Sum up all orders
  const subtotal = orders.reduce((sum, order) => {
    // Total is calculated with tax and service charge in storage.ts
    // Let's deduce subtotal back to keep layout clean, or calculate subtotal directly.
    // Let's sum the item subtotal.
    return sum + order.items.reduce((itemSum, item) => {
      const getExtraPrice = (extra: string) => {
        if (extra.includes('Gelato') || extra.includes('Mushrooms')) return 2.50;
        if (extra.includes('Avocado') || extra.includes('Espresso')) return 2.00;
        if (extra.includes('Sauce') || extra.includes('Honey')) return 0.75;
        return 1.50;
      };
      const itemExtrasPrice = (item.customizations.extras || []).reduce((s, ext) => s + getExtraPrice(ext), 0);
      return itemSum + (item.menuItem.price + itemExtrasPrice) * item.quantity;
    }, 0);
  }, 0);

  const tax = subtotal * 0.08;
  const serviceCharge = subtotal * 0.10;
  const grandTotal = subtotal + tax + serviceCharge;
  const totalPerPerson = grandTotal / splitCount;

  const handlePay = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };

  const handleDone = () => {
    onPaymentSuccess();
    onClose();
    setStep('review');
    setSplitCount(1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs p-0 sm:items-center sm:p-4">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={() => step !== 'processing' && onClose()} />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-zinc-950 sm:max-w-md sm:rounded-3xl animate-in slide-in-from-bottom duration-300">
        
        {step !== 'processing' && step !== 'success' && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            ✕
          </button>
        )}

        {/* STEP 1: REVIEW BILL & SPLIT COUNT */}
        {step === 'review' && (
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Checkout Session
            </span>
            <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-0.5">
              Bill Summary • Table {tableId}
            </h2>

            {/* Orders summary */}
            <div className="mt-4 max-h-[25vh] overflow-y-auto space-y-2 pr-1">
              {orders.map((order) => (
                <div key={order.id} className="rounded-xl bg-zinc-50 dark:bg-zinc-900 p-3 text-xs border border-zinc-100 dark:border-zinc-850">
                  <div className="flex justify-between font-bold text-zinc-700 dark:text-zinc-300">
                    <span>Order #{order.id.toUpperCase()}</span>
                    <span>${order.total.toFixed(2)}</span>
                  </div>
                  <div className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1">
                    {order.items.map(i => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                  </div>
                </div>
              ))}
            </div>

            <hr className="my-4 border-zinc-100 dark:border-zinc-900" />

            {/* Split controls */}
            <div className="mb-4">
              <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
                Split Bill
              </h4>
              <div className="flex items-center justify-between rounded-2xl border border-zinc-100 dark:border-zinc-900 p-3 bg-zinc-50/50 dark:bg-zinc-900/50">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-450">
                  Number of guests:
                </span>
                <div className="flex items-center gap-1 p-0.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <button
                    onClick={() => setSplitCount(Math.max(1, splitCount - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-zinc-700 hover:bg-zinc-50 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-850"
                  >
                    －
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {splitCount}
                  </span>
                  <button
                    onClick={() => setSplitCount(splitCount + 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-zinc-700 hover:bg-zinc-50 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-850"
                  >
                    ＋
                  </button>
                </div>
              </div>
            </div>

            {/* Split breakdown */}
            <div className="rounded-2xl border border-zinc-100 dark:border-zinc-900 p-4 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>VAT (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Service Charge (10%)</span>
                <span>${serviceCharge.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-zinc-950 dark:text-zinc-50 pt-2 border-t border-dashed border-zinc-250 dark:border-zinc-850">
                <span>Grand Total</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
              {splitCount > 1 && (
                <div className="flex justify-between text-sm font-black text-amber-600 dark:text-amber-400 pt-1.5 border-t border-zinc-100 dark:border-zinc-900">
                  <span>Per Person ({splitCount}x)</span>
                  <span>${totalPerPerson.toFixed(2)}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setStep('pay')}
              className="w-full mt-5 rounded-full bg-zinc-950 py-3.5 px-6 text-center text-sm font-bold text-white shadow-xl transition-all duration-300 hover:bg-amber-650 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400"
            >
              Proceed to Payment
            </button>
          </div>
        )}

        {/* STEP 2: CHOOSE PAYMENT METHOD */}
        {step === 'pay' && (
          <div>
            <button
              onClick={() => setStep('review')}
              className="text-xs font-semibold text-zinc-450 hover:text-zinc-800 dark:hover:text-zinc-200 mb-4 flex items-center gap-1"
            >
              ← Back to Review
            </button>
            
            <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
              Choose Payment
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Select your simulated payment method. Total: <span className="font-bold text-amber-600 dark:text-amber-400">${grandTotal.toFixed(2)}</span>
              {splitCount > 1 && ` ($${totalPerPerson.toFixed(2)} per person)`}
            </p>

            {/* Methods */}
            <div className="mt-5 space-y-2">
              {[
                { id: 'card', title: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
                { id: 'upi', title: 'UPI / QR Scan', icon: '📱', desc: 'Instant bank transfer' },
                { id: 'wallet', title: 'Apple Pay / GPay', icon: '👛', desc: 'Secure mobile payment' }
              ].map((method) => (
                <label
                  key={method.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === method.id
                      ? 'border-amber-500 bg-amber-500/5 dark:bg-amber-500/10'
                      : 'border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id as 'card' | 'upi' | 'wallet')}
                      className="text-amber-600 focus:ring-amber-500 dark:bg-zinc-900 dark:border-zinc-800"
                    />
                    <div>
                      <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                        <span>{method.icon}</span> {method.title}
                      </span>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{method.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <button
              onClick={handlePay}
              className="w-full mt-6 rounded-full bg-zinc-950 py-3.5 px-6 text-center text-sm font-bold text-white shadow-xl transition-all duration-300 hover:bg-amber-650 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400"
            >
              Simulate Pay ${grandTotal.toFixed(2)}
            </button>
          </div>
        )}

        {/* STEP 3: PROCESSING SPINNER */}
        {step === 'processing' && (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            {/* Beautiful Custom CSS Spinner */}
            <div className="h-12 w-12 rounded-full border-4 border-amber-550 border-t-transparent animate-spin mb-4" />
            <h3 className="text-base font-bold text-zinc-850 dark:text-zinc-150">
              Processing Payment...
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
              Contacting secure banking host. Please do not close or reload this window.
            </p>
          </div>
        )}

        {/* STEP 4: SUCCESS & RECEIPT */}
        {step === 'success' && (
          <div className="text-center">
            <span className="text-4xl">🎉</span>
            <h3 className="text-lg font-black text-emerald-650 dark:text-emerald-400 mt-2">
              Payment Successful!
            </h3>
            <p className="text-xs text-zinc-550 dark:text-zinc-400 mt-0.5">
              Thank you for dining at L&apos;Ambroisie Bistro
            </p>

            {/* Receipt layout */}
            <div className="mt-5 border-t border-b border-dashed border-zinc-200 dark:border-zinc-800 py-4 px-2 text-left text-xs bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl space-y-2">
              <div className="flex justify-between font-bold text-zinc-700 dark:text-zinc-300">
                <span>Receipt Number:</span>
                <span className="font-mono">#{txnNumber}</span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Table:</span>
                <span>Table {tableId}</span>
              </div>
              <div className="flex justify-between text-zinc-550 dark:text-zinc-450">
                <span>Date:</span>
                <span>{new Date().toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Split Option:</span>
                <span>{splitCount} {splitCount === 1 ? 'Guest' : 'Guests (Equal Split)'}</span>
              </div>
              <div className="border-t border-dashed border-zinc-200 dark:border-zinc-800 pt-2 flex justify-between font-black text-sm text-zinc-950 dark:text-zinc-50">
                <span>Total Paid:</span>
                <span className="text-amber-600 dark:text-amber-400">${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleDone}
              className="w-full mt-6 rounded-full bg-emerald-600 py-3.5 px-6 text-center text-sm font-bold text-white shadow-xl transition-all duration-300 hover:bg-emerald-700 hover:shadow-emerald-500/20 active:scale-98"
            >
              Done & Clear Table
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
