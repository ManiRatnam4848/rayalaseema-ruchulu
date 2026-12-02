import { useSiteData } from '../context/SiteDataContext';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CartSummary } from '../types/menu';
import { formatUsd } from '../utils/menuLogic';
import { DishImage } from './DishImage';

interface OrderDrawerProps {
  isOpen: boolean;
  summary: CartSummary;
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

export function OrderDrawer({
  isOpen,
  summary,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: OrderDrawerProps) {
  const { info } = useSiteData();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState('ASAP (25–35 mins)');
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    name: string;
    pickupTime: string;
    total: number;
  } | null>(null);

  // There is no real checkout here: send people to the restaurant's real Square ordering page.
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(info.orderOnlineUrl, '_blank', 'noopener,noreferrer');
  };

  const handleClose = () => {
    if (confirmedOrder) {
      setConfirmedOrder(null);
      setCustomerName('');
      setCustomerPhone('');
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, confirmedOrder]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Order Bag"
          className="fixed inset-0 z-[100] flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#231F20]/50 backdrop-blur-xs"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl border-l border-[#4A0E14]/15 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#4A0E14]/15 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
                  Plan Your Meal
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#4A0E14]">
                  Your Order Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close order bag"
                className="p-2 rounded-full text-[#4A0E14] hover:bg-[#4A0E14]/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
              {confirmedOrder ? (
                <div
                  data-testid="order-confirmation"
                  className="py-10 text-center space-y-4"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#4A0E14] mx-auto" strokeWidth={1.5} />
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C59B3E]">
                    Order {confirmedOrder.orderNumber} Confirmed
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#4A0E14]">
                    Thank you, {confirmedOrder.name}
                  </h3>
                  <p className="text-sm text-[#231F20]/80 leading-relaxed">
                    Our kitchen is preparing your Rayalaseema feast fresh to order. Pickup window:{' '}
                    <span className="font-semibold">{confirmedOrder.pickupTime}</span>.
                  </p>
                  <div className="rounded-lg bg-[#F5F1E8] border border-[#4A0E14]/15 p-4 text-sm">
                    <span className="text-[#231F20]/70">Total Paid at Pickup: </span>
                    <span className="font-semibold text-[#4A0E14] tabular-nums">
                      {formatUsd(confirmedOrder.total)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-2 rounded-full bg-[#4A0E14] text-[#FAF7F2] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : summary.items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-[#4A0E14]/35 mx-auto" strokeWidth={1.4} />
                  <p className="font-serif text-xl font-semibold text-[#4A0E14]">
                    Your order bag is empty
                  </p>
                  <p className="text-xs text-[#231F20]/70 max-w-xs mx-auto leading-relaxed">
                    Select any dish from the Rayalaseema Specials wheel or scroll our full menu to
                    begin your order.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#4A0E14]/12">
                  {summary.items.map((item) => (
                    <li key={item.cartKey} className="py-4 flex gap-3.5 items-start">
                      <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#4A0E14]/12">
                        <DishImage src={item.image} alt={item.name} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-base font-semibold text-[#4A0E14] leading-snug">
                              {item.name}
                            </h3>
                            {item.variantLabel && (
                              <p className="text-[11px] font-medium text-[#C59B3E]">
                                {item.variantLabel}
                              </p>
                            )}
                          </div>
                          <span className="text-sm font-semibold text-[#4A0E14] tabular-nums shrink-0">
                            {formatUsd(item.unitPrice * item.quantity)}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#4A0E14]/20 bg-[#F5F1E8]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.cartKey, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="p-1.5 text-[#4A0E14] hover:text-[#C59B3E] transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold text-[#4A0E14] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.cartKey, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="p-1.5 text-[#4A0E14] hover:text-[#C59B3E] transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.cartKey)}
                            aria-label={`Remove ${item.name} from bag`}
                            className="p-1.5 text-[#231F20]/50 hover:text-[#991b1b] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Totals + Checkout Form */}
            {!confirmedOrder && summary.items.length > 0 && (
              <form
                onSubmit={handleCheckout}
                className="border-t border-[#4A0E14]/15 bg-[#F5F1E8] px-6 py-5 space-y-4"
              >
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#231F20]/80">
                    <span>Subtotal ({summary.itemCount} items)</span>
                    <span className="tabular-nums font-medium">{formatUsd(summary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#231F20]/80">
                    <span>Estimated Tax</span>
                    <span className="tabular-nums font-medium">{formatUsd(summary.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#4A0E14] pt-1.5 border-t border-[#4A0E14]/12">
                    <span>Total</span>
                    <span data-testid="cart-total" className="tabular-nums">
                      {formatUsd(summary.total)}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#231F20]/70">
                  This list helps you plan your meal. To place your order and pay, continue to our
                  official online ordering page and add these dishes there.
                </p>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#4A0E14] hover:bg-[#3A0A0F] border border-[#C59B3E]/60 text-[#FAF7F2] py-3 text-xs font-semibold tracking-[0.16em] uppercase transition-colors"
                >
                  Continue to Order on Square ↗
                </button>
              </form>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
