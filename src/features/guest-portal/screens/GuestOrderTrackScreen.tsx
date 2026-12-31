import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { guestOrderApi, GuestOrderSummaryDto } from '@/services/guestOrderApi';
import {
  UtensilsCrossed,
  Clock,
  CheckCircle2,
  ChefHat,
  Truck,
  Sparkles,
  Phone,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  BedDouble,
  ShieldCheck,
  PackageCheck,
} from 'lucide-react';

export const GuestOrderTrackScreen: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<GuestOrderSummaryDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!orderNumber) return;
    const res = await guestOrderApi.getGuestOrderDetails(orderNumber);
    if (res.success && res.data) {
      setOrder(res.data);
      setErrorMsg(null);
    } else {
      setErrorMsg(res.message || 'Order not found.');
    }
    setLoading(false);
  }, [orderNumber]);

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 8000); // Poll status every 8s
    return () => clearInterval(interval);
  }, [fetchOrder]);

  // Stepper milestones
  const steps = [
    { key: 'PLACED', title: 'Order Placed', desc: 'Received by kitchen pass' },
    { key: 'ACCEPTED', title: 'Accepted', desc: 'Confirmed by culinary chef' },
    { key: 'COOKING', title: 'In Kitchen', desc: 'Actively preparing your dishes' },
    { key: 'OUT_FOR_DELIVERY', title: 'On the Way', desc: 'Room service runner en route' },
    { key: 'DELIVERED', title: 'Delivered', desc: 'Delivered to your room' },
  ];

  const currentStepIndex = useMemo(() => {
    if (!order) return 0;
    const s = order.status;
    if (s === 'PLACED') return 0;
    if (s === 'ACCEPTED') return 1;
    if (s === 'COOKING') return 2;
    if (s === 'READY' || s === 'OUT_FOR_DELIVERY') return 3;
    if (s === 'DELIVERED' || s === 'SERVED') return 4;
    return 0;
  }, [order]);

  // Calculate estimated remaining minutes
  const remainingMins = useMemo(() => {
    if (!order || order.status === 'DELIVERED' || order.status === 'CANCELLED') {
      return 0;
    }
    const placedTime = new Date(order.placedAt).getTime();
    const totalEst = (order.estimatedDeliveryMinutes || 30) * 60 * 1000;
    const elapsed = Date.now() - placedTime;
    const remaining = Math.max(0, Math.ceil((totalEst - elapsed) / (1000 * 60)));
    return remaining;
  }, [order]);

  if (loading && !order) {
    return (
      <div className="h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-3 border-amber-600 border-t-transparent animate-spin rounded-full mb-3" />
        <p className="text-xs text-slate-500">Retrieving live room order status...</p>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-10 h-10 text-rose-500 mb-2" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Order Not Found
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-xs">{errorMsg}</p>
        <Link
          to="/"
          className="mt-4 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold shadow-xs"
        >
          Return to Portal
        </Link>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full overflow-y-auto overflow-x-hidden overscroll-y-contain [-webkit-overflow-scrolling:touch] bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white px-3 pt-3 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:p-6 lg:p-8 flex flex-col items-center">
      <div className="my-auto w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 block">
              Grand Hotel & Resort
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs font-mono font-bold text-slate-500">
              #{order.orderNumber}
            </span>
          </div>

          <span className="px-3 py-1 rounded-full bg-amber-600 text-white font-extrabold text-xs shadow-xs tracking-wide">
            ROOM {order.roomNumber}
          </span>
        </div>

        {/* Hero ETA Status Banner */}
        <div className="p-6 text-center bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent border-b border-slate-100 dark:border-slate-800">
          {order.status === 'DELIVERED' ? (
            <div className="space-y-1">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Order Delivered!
              </h2>
              <p className="text-xs text-slate-500">
                Delivered to Suite {order.roomNumber}. Thank you for ordering room service!
              </p>
            </div>
          ) : order.status === 'CANCELLED' ? (
            <div className="space-y-1">
              <div className="w-14 h-14 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto mb-2">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Order Cancelled
              </h2>
              <p className="text-xs text-slate-500">
                This order was cancelled. Please contact Room Service at ext 204.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Live In-Room Order Tracking</span>
              </div>

              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-mono">
                ~{remainingMins} mins
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Estimated delivery to Room {order.roomNumber}
              </p>

              {order.deliveryStaffName && (
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 inline-block shadow-xs">
                  Assigned Runner: <span className="font-bold text-amber-600">{order.deliveryStaffName}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Responsive Grid: Left Column = Stepper, Right Column = Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
          {/* Milestone Stepper */}
          {order.status !== 'CANCELLED' && (
            <div className="p-5 sm:p-6 space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Preparation Milestones
              </h3>

              <div className="space-y-3.5">
                {steps.map((step, idx) => {
                  const isPassed = idx < currentStepIndex;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <div key={step.key} className="flex items-start gap-3 text-xs">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                            isPassed
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : isCurrent
                              ? 'bg-amber-600 text-white ring-4 ring-amber-100 dark:ring-amber-950'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isPassed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <span className="text-[10px] font-bold">{idx + 1}</span>
                          )}
                        </div>
                        {idx < steps.length - 1 && (
                          <div
                            className={`w-0.5 h-7 my-0.5 ${
                              idx < currentStepIndex
                                ? 'bg-emerald-500'
                                : 'bg-slate-200 dark:bg-slate-800'
                            }`}
                          />
                        )}
                      </div>

                      <div className="pt-0.5">
                        <div
                          className={`font-bold ${
                            isCurrent
                              ? 'text-amber-600 dark:text-amber-400'
                              : isPassed
                              ? 'text-slate-800 dark:text-slate-200'
                              : 'text-slate-400'
                          }`}
                        >
                          {step.title}
                        </div>
                        <div className="text-[11px] text-slate-400">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ordered Items & Bill Summary */}
          <div className="p-5 sm:p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Ordered Items
              </h3>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
                {order.items?.map((item) => (
                  <div key={item.id} className="p-3 flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px]">
                        {item.quantity}x
                      </span>
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white block">
                          {item.itemName}
                        </span>
                        {item.notes && (
                          <p className="text-[10px] text-slate-400 italic">"{item.notes}"</p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200 shrink-0">
                      ${item.totalPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill Summary */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-xs space-y-1.5 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono">${order.subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>In-Room F&B Tax (5%)</span>
                <span className="font-mono">${order.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-xs text-slate-900 dark:text-white pt-1.5 border-t border-slate-200 dark:border-slate-700">
                <span>Total Amount</span>
                <span className="font-mono text-amber-600 text-sm">
                  ${order.totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="pt-1 text-[11px] text-slate-400 flex justify-between">
                <span>Payment Mode</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {order.paymentMethod === 'CHARGE_TO_ROOM'
                    ? 'Charged to Room Folio'
                    : 'Pay on Delivery'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Support CTA */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 text-center flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-slate-500">
            Need adjustments? Dial <span className="font-bold font-mono">204</span> from your room phone.
          </p>
          <button
            onClick={fetchOrder}
            className="inline-flex items-center text-xs font-bold text-amber-600 hover:text-amber-700"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refresh Status
          </button>
        </div>
      </div>
    </div>
  );
};
