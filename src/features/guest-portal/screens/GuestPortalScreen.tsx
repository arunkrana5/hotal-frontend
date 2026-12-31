import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  guestOrderApi,
  QrValidationResultDto,
  GuestSessionDto,
  MenuItemDto,
  VariantGroup,
  AddOnOption,
  GuestPlaceOrderRequest,
  GuestCreateServiceRequest,
} from '@/services/guestOrderApi';
import { toast } from 'sonner';
import {
  UtensilsCrossed,
  Sparkles,
  ShoppingBag,
  Clock,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  ShieldAlert,
  KeyRound,
  Phone,
  BedDouble,
  ChevronRight,
  Flame,
  Droplet,
  Wrench,
  Luggage,
  ShieldCheck,
  Send,
  ArrowRight,
  Check,
  Info,
} from 'lucide-react';

interface SelectedCustomization {
  selectedVariants: Record<string, string>; // variant group name -> option name
  selectedAddOns: string[]; // array of add-on names
  optionsPrice: number;
}

interface CartItem {
  id: string; // unique key combining menuItemId + options
  menuItem: MenuItemDto;
  quantity: number;
  notes: string;
  selectedVariants: Record<string, string>;
  selectedAddOns: string[];
  unitPrice: number;
  optionsPrice: number;
}

export const GuestPortalScreen: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  // QR validation & Session
  const [validating, setValidating] = useState<boolean>(true);
  const [qrInfo, setQrInfo] = useState<QrValidationResultDto | null>(null);
  const [session, setSession] = useState<GuestSessionDto | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // PIN security
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinSubmitting, setPinSubmitting] = useState<boolean>(false);

  // Active View Tab: 'MENU' or 'SERVICES'
  const [activeTab, setActiveTab] = useState<'MENU' | 'SERVICES'>('MENU');

  // Menu items & filtering
  const [menuItems, setMenuItems] = useState<MenuItemDto[]>([]);
  const [menuLoading, setMenuLoading] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dietaryFilter, setDietaryFilter] = useState<'ALL' | 'VEG' | 'NON_VEG' | 'VEGAN'>('ALL');

  // Customization Modal / Bottom Sheet
  const [customizingItem, setCustomizingItem] = useState<MenuItemDto | null>(null);
  const [modalVariants, setModalVariants] = useState<Record<string, string>>({});
  const [modalAddOns, setModalAddOns] = useState<string[]>([]);
  const [modalNotes, setModalNotes] = useState<string>('');
  const [modalQuantity, setModalQuantity] = useState<number>(1);

  // Cart State
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [cartDrawerOpen, setCartDrawerOpen] = useState<boolean>(false);
  const [contactPhone, setContactPhone] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'CHARGE_TO_ROOM' | 'PAY_ON_DELIVERY'>('CHARGE_TO_ROOM');
  const [placingOrder, setPlacingOrder] = useState<boolean>(false);

  // Service Request
  const [serviceModal, setServiceModal] = useState<{ type: string; title: string; dept: string } | null>(null);
  const [serviceDescription, setServiceDescription] = useState<string>('');
  const [serviceSubmitting, setServiceSubmitting] = useState<boolean>(false);

  // 1. Resolve QR token on mount
  useEffect(() => {
    if (!token) {
      setErrorMessage('No room QR token provided. Please scan the QR code located in your guest room.');
      setValidating(false);
      return;
    }

    const validateToken = async () => {
      setValidating(true);
      const res = await guestOrderApi.resolveQrToken(token);
      if (res.success && res.data && res.data.isValid) {
        setQrInfo(res.data);
        if (!res.data.requirePin) {
          await startSession(token, null, res.data.guestName || undefined);
        }
      } else {
        setErrorMessage(res.message || res.data?.errorMessage || 'This room QR code is invalid or has expired.');
      }
      setValidating(false);
    };

    validateToken();
  }, [token]);

  // Start guest session
  const startSession = async (qrToken: string, pin: string | null, guestName?: string) => {
    try {
      setPinSubmitting(true);
      const res = await guestOrderApi.initSession({
        qrToken,
        pinCode: pin,
        guestName,
      });

      if (res.success && res.data) {
        setSession(res.data);
        setPinError(null);
        await loadMenu(res.data.sessionToken);
      } else {
        setPinError(res.message || 'Incorrect PIN code. Please check with the front desk.');
      }
    } catch (err: any) {
      setPinError(err.message || 'Failed to authenticate room session.');
    } finally {
      setPinSubmitting(false);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim() || !token) return;
    startSession(token, pinInput.trim());
  };

  const loadMenu = async (sessionToken: string) => {
    setMenuLoading(true);
    const res = await guestOrderApi.getGuestMenu(sessionToken);
    if (res.success && res.data) {
      setMenuItems(res.data);
    }
    setMenuLoading(false);
  };

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    menuItems.forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [menuItems]);

  // Filtered menu
  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }
      if (dietaryFilter === 'VEG' && item.dietaryType !== 'VEG' && item.dietaryType !== 'VEGAN') {
        return false;
      }
      if (dietaryFilter === 'NON_VEG' && item.dietaryType !== 'NON_VEG') {
        return false;
      }
      if (dietaryFilter === 'VEGAN' && item.dietaryType !== 'VEGAN') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.itemName.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [menuItems, selectedCategory, dietaryFilter, searchQuery]);

  // -------------------------------------------------------------
  // CUSTOMIZATION MODAL / BOTTOM SHEET HANDLERS
  // -------------------------------------------------------------
  const handleOpenCustomize = (item: MenuItemDto) => {
    setCustomizingItem(item);
    setModalQuantity(1);
    setModalNotes('');

    // Pre-populate default variant selections
    const defaultVariants: Record<string, string> = {};
    if (item.variantsJson) {
      try {
        const groups: VariantGroup[] = JSON.parse(item.variantsJson);
        groups.forEach((g) => {
          if (g.options.length > 0) {
            defaultVariants[g.name] = g.options[0].name;
          }
        });
      } catch {}
    }
    setModalVariants(defaultVariants);
    setModalAddOns([]);
  };

  // Compute calculated unit price for current customization in modal
  const modalCalculatedUnitPrice = useMemo(() => {
    if (!customizingItem) return 0;
    let total = customizingItem.price;

    // Variants price delta
    if (customizingItem.variantsJson) {
      try {
        const groups: VariantGroup[] = JSON.parse(customizingItem.variantsJson);
        groups.forEach((g) => {
          const selectedOptionName = modalVariants[g.name];
          const matchedOpt = g.options.find((o) => o.name === selectedOptionName);
          if (matchedOpt) total += matchedOpt.price;
        });
      } catch {}
    }

    // Add-ons price
    if (customizingItem.addOnsJson) {
      try {
        const addOnsList: AddOnOption[] = JSON.parse(customizingItem.addOnsJson);
        addOnsList.forEach((ao) => {
          if (modalAddOns.includes(ao.name)) {
            total += ao.price;
          }
        });
      } catch {}
    }

    return total;
  }, [customizingItem, modalVariants, modalAddOns]);

  const handleAddCustomizedToCart = () => {
    if (!customizingItem) return;

    const basePrice = customizingItem.price;
    const optionsPrice = modalCalculatedUnitPrice - basePrice;

    // Create unique key for item based on selected variants and add-ons
    const variantKey = Object.entries(modalVariants)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join('|');
    const addOnKey = [...modalAddOns].sort().join(',');
    const cartItemId = `${customizingItem.id}-${variantKey}-${addOnKey}`;

    setCart((prev) => {
      const existing = prev[cartItemId];
      const newQty = existing ? existing.quantity + modalQuantity : modalQuantity;

      return {
        ...prev,
        [cartItemId]: {
          id: cartItemId,
          menuItem: customizingItem,
          quantity: newQty,
          notes: modalNotes.trim() || existing?.notes || '',
          selectedVariants: { ...modalVariants },
          selectedAddOns: [...modalAddOns],
          unitPrice: modalCalculatedUnitPrice,
          optionsPrice,
        },
      };
    });

    toast.success(`Added ${customizingItem.itemName} to order`);
    setCustomizingItem(null);
  };

  // Quick Add for items without options
  const handleQuickAdd = (item: MenuItemDto) => {
    const hasOptions =
      (item.variantsJson && item.variantsJson.length > 5) ||
      (item.addOnsJson && item.addOnsJson.length > 5);

    if (hasOptions) {
      handleOpenCustomize(item);
      return;
    }

    const cartItemId = `${item.id}-standard`;
    setCart((prev) => {
      const existing = prev[cartItemId];
      const newQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [cartItemId]: {
          id: cartItemId,
          menuItem: item,
          quantity: newQty,
          notes: existing?.notes || '',
          selectedVariants: {},
          selectedAddOns: [],
          unitPrice: item.price,
          optionsPrice: 0,
        },
      };
    });

    toast.success(`Added ${item.itemName} to order`);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[cartItemId];
      if (!existing) return prev;
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        const copy = { ...prev };
        delete copy[cartItemId];
        return copy;
      }
      return {
        ...prev,
        [cartItemId]: { ...existing, quantity: newQty },
      };
    });
  };

  // Cart Totals
  const { cartItemsList, cartTotalCount, cartSubtotal, cartTax, cartGrandTotal } = useMemo(() => {
    const list = Object.values(cart);
    const count = list.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = list.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% F&B Tax
    const grandTotal = subtotal + tax;
    return {
      cartItemsList: list,
      cartTotalCount: count,
      cartSubtotal: subtotal,
      cartTax: tax,
      cartGrandTotal: grandTotal,
    };
  }, [cart]);

  // Place Order
  const handlePlaceOrder = async () => {
    if (!session || cartItemsList.length === 0) return;

    setPlacingOrder(true);
    const orderPayload: GuestPlaceOrderRequest = {
      sessionToken: session.sessionToken,
      guestDisplayName: session.guestDisplayName,
      deliveryContactPhone: contactPhone.trim() || undefined,
      specialInstructions: specialInstructions.trim() || undefined,
      paymentMethod,
      items: cartItemsList.map((c) => ({
        menuItemId: c.menuItem.id,
        quantity: c.quantity,
        notes: c.notes.trim() || undefined,
        selectedVariantsJson:
          Object.keys(c.selectedVariants).length > 0
            ? JSON.stringify(c.selectedVariants)
            : undefined,
        selectedAddOnsJson:
          c.selectedAddOns.length > 0 ? JSON.stringify(c.selectedAddOns) : undefined,
        optionsPrice: c.optionsPrice,
      })),
    };

    try {
      const res = await guestOrderApi.placeGuestOrder(orderPayload);
      if (res.success && res.data) {
        toast.success('Your order has been received by the kitchen!');
        setCart({});
        setCartDrawerOpen(false);
        navigate(`/guest/order/${res.data.orderNumber}`);
      } else {
        toast.error(res.message || 'Failed to place order. Please check availability.');
      }
    } catch {
      toast.error('An error occurred while transmitting your order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  // Submit Hotel Service Request
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !serviceModal) return;

    setServiceSubmitting(true);
    const payload: GuestCreateServiceRequest = {
      sessionToken: session.sessionToken,
      requestType: serviceModal.type,
      description: serviceDescription.trim() || undefined,
    };

    try {
      const res = await guestOrderApi.createGuestServiceRequest(payload);
      if (res.success) {
        toast.success(`Request logged. Our team is on the way to Room ${session.roomNumber}!`);
        setServiceModal(null);
        setServiceDescription('');
      } else {
        toast.error(res.message || 'Failed to submit service request.');
      }
    } catch {
      toast.error('Unable to send service request.');
    } finally {
      setServiceSubmitting(false);
    }
  };

  // -------------------------------------------------------------
  // STATE: VALIDATING / LOADING
  // -------------------------------------------------------------
  if (validating) {
    return (
      <div className="h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="h-12 w-12 rounded-full border-3 border-amber-600 border-t-transparent animate-spin mb-4" />
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
          Connecting to your guest suite...
        </h2>
        <p className="text-xs text-slate-400 mt-1">Verifying room QR security token</p>
      </div>
    );
  }

  // -------------------------------------------------------------
  // STATE: ERROR / INVALID TOKEN
  // -------------------------------------------------------------
  if (errorMessage || !qrInfo) {
    return (
      <div className="h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="h-14 w-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mb-4">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Room QR Unavailable
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-xs">
          {errorMessage || 'The QR token could not be verified.'}
        </p>
        <div className="mt-6 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left max-w-xs w-full text-xs space-y-2 shadow-sm">
          <div className="font-semibold text-slate-700 dark:text-slate-300">
            Need in-room dining assistance?
          </div>
          <p className="text-slate-500">
            Please dial <span className="font-bold font-mono">0</span> or <span className="font-bold font-mono">204</span> from your room phone to reach Guest Services.
          </p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // STATE: PIN ENTRY REQUIRED
  // -------------------------------------------------------------
  if (qrInfo.requirePin && !session) {
    return (
      <div className="h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-50 dark:bg-slate-950 flex flex-col items-center p-6">
        <div className="my-auto max-w-sm w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl text-center">
          <div className="h-12 w-12 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
            <KeyRound className="h-6 w-6" />
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 text-xs font-bold uppercase tracking-wider">
            Room {qrInfo.roomNumber}
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">
            Enter Room PIN
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            This room is protected with a security PIN. Enter the PIN provided at check-in.
          </p>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                placeholder="••••"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                autoFocus
                className="w-full text-center text-2xl tracking-widest font-mono py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {pinError && (
                <p className="text-xs text-rose-500 mt-1.5 font-medium">{pinError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={pinSubmitting || !pinInput.trim()}
              className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-sm shadow-md transition"
            >
              {pinSubmitting ? 'Verifying...' : 'Unlock Guest Menu'}
            </button>
          </form>

          <p className="text-[11px] text-slate-400 mt-4">
            If you did not receive a PIN, please contact the Front Desk.
          </p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // STATE: ACTIVE RESPONSIVE GUEST PORTAL
  // -------------------------------------------------------------
  const isOverlayOpen = Boolean(customizingItem || cartDrawerOpen || serviceModal);

  return (
    <div
      className={`h-[100dvh] w-full overflow-x-hidden overscroll-y-contain [-webkit-overflow-scrolling:touch] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white ${
        isOverlayOpen ? 'overflow-y-hidden' : 'overflow-y-auto'
      }`}
    >
      {/* Sticky Header with Luxury Hospitality Branding */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 block">
                Grand Hotel & Resort
              </span>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                Guest In-Room Service
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="text-right">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-xs font-black shadow-xs tracking-wide">
                ROOM {session?.roomNumber || qrInfo.roomNumber}
              </span>
              {session?.guestDisplayName && (
                <div className="text-[10px] font-medium text-slate-400 truncate max-w-[120px] sm:max-w-[160px]">
                  {session.guestDisplayName}
                </div>
              )}
            </div>

            {/* Desktop Cart Button */}
            {cartTotalCount > 0 && (
              <button
                onClick={() => setCartDrawerOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md transition-all shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{cartTotalCount} items • ${cartGrandTotal.toFixed(2)}</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Switcher: Dining vs Hotel Services */}
        <div className="max-w-7xl mx-auto mt-3">
          <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-xs font-semibold max-w-md mx-auto sm:mx-0">
            <button
              onClick={() => setActiveTab('MENU')}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition ${
                activeTab === 'MENU'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>In-Room Dining</span>
            </button>
            <button
              onClick={() => setActiveTab('SERVICES')}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition ${
                activeTab === 'SERVICES'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BedDouble className="w-3.5 h-3.5" />
              <span>Hotel Services</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12 space-y-4">
        {/* TAB 1: IN-ROOM DINING */}
        {activeTab === 'MENU' && (
          <div className="space-y-4">
            {/* Search, Filter & Category Navigation Bar */}
            <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search dishes, chef specialties, desserts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                {/* Dietary Filter Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar shrink-0">
                  {[
                    { key: 'ALL', label: 'All' },
                    { key: 'VEG', label: 'Veg' },
                    { key: 'NON_VEG', label: 'Non-Veg' },
                    { key: 'VEGAN', label: 'Vegan' },
                  ].map((d) => (
                    <button
                      key={d.key}
                      onClick={() => setDietaryFilter(d.key as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                        dietaryFilter === d.key
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Horizontal Scrollable Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-t border-slate-100 dark:border-slate-800/60 pt-2.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat === 'ALL' ? 'All Items' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Products Grid */}
            {menuLoading ? (
              <div className="py-20 text-center text-xs text-slate-400">
                <div className="w-8 h-8 rounded-full border-2 border-amber-600 border-t-transparent animate-spin mx-auto mb-2" />
                Loading in-room culinary selections...
              </div>
            ) : filteredMenu.length === 0 ? (
              <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
                <UtensilsCrossed className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  No matching dishes found
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Try adjusting your search query or dietary filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                {filteredMenu.map((item) => {
                  const hasCustomizations =
                    (item.variantsJson && item.variantsJson.length > 5) ||
                    (item.addOnsJson && item.addOnsJson.length > 5);

                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      {/* Product Image & Badges */}
                      <div className="relative aspect-video sm:aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.itemName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700">
                            <UtensilsCrossed className="w-8 h-8 mb-1" />
                            <span className="text-[10px] uppercase font-bold tracking-wider">
                              Artisanal Dish
                            </span>
                          </div>
                        )}

                        {/* Top Badges */}
                        <div className="absolute top-2 left-2 flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold backdrop-blur-md shadow-xs ${
                              item.dietaryType === 'VEG' || item.dietaryType === 'VEGAN'
                                ? 'bg-emerald-500/90 text-white'
                                : 'bg-rose-500/90 text-white'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            {item.dietaryType}
                          </span>

                          {item.isFeatured && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-xs">
                              Chef's Choice
                            </span>
                          )}
                        </div>

                        {/* Prep time badge */}
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-400" />
                          <span>{item.preparationTimeMinutes} min</span>
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="p-3.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                              {item.itemName}
                            </h3>
                            <span className="font-extrabold text-sm text-amber-600 dark:text-amber-400 whitespace-nowrap">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>

                          {item.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                              {item.description}
                            </p>
                          )}

                          {item.allergens && (
                            <div className="mt-2 text-[10px] text-amber-700 dark:text-amber-400 flex items-center gap-1">
                              <Info className="w-3 h-3 shrink-0" />
                              <span className="truncate">Contains: {item.allergens}</span>
                            </div>
                          )}
                        </div>

                        {/* Bottom Actions */}
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                          {hasCustomizations ? (
                            <button
                              onClick={() => handleOpenCustomize(item)}
                              className="w-full py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/20 flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <span>Customize</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleQuickAdd(item)}
                              className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Order</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: HOTEL SERVICES */}
        {activeTab === 'SERVICES' && (
          <div className="space-y-4">
            <div className="bg-amber-600 text-white p-5 rounded-3xl shadow-lg flex items-center justify-between">
              <div>
                <h3 className="font-serif font-extrabold text-lg">Suite & In-Room Amenities</h3>
                <p className="text-xs text-amber-100 mt-1 max-w-md">
                  Request extra linens, housekeeping, baggage assistance, or maintenance dispatched directly to Room {session?.roomNumber || qrInfo.roomNumber}.
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <BedDouble className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                { type: 'TOWELS', title: 'Fresh Towels & Linens', desc: 'Extra bath sheets, hand towels, or bathrobes', icon: Sparkles },
                { type: 'CLEANING', title: 'Room Refresh / Cleaning', desc: 'Full housekeeping service or turndown', icon: BedDouble },
                { type: 'LUGGAGE', title: 'Luggage & Bellhop Assistance', desc: 'Assistance with bags for arrival or departure', icon: Luggage },
                { type: 'MAINTENANCE', title: 'Engineering & Maintenance', desc: 'AC adjustment, lighting, or technical check', icon: Wrench },
                { type: 'WATER', title: 'Mineral Water & Refreshments', desc: 'Sparkling or still water bottles', icon: Droplet },
                { type: 'OTHER', title: 'Special Concierge Request', desc: 'Any other personalized assistance', icon: Phone },
              ].map((svc) => {
                const Icon = svc.icon;
                return (
                  <button
                    key={svc.type}
                    onClick={() => setServiceModal({ type: svc.type, title: svc.title, dept: 'Housekeeping' })}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-amber-500 transition-all flex items-start gap-3.5 shadow-xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">{svc.title}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{svc.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ------------------------------------------------------------- */}
      {/* FLOATING MOBILE CART BAR (Visible when cart has items) */}
      {/* ------------------------------------------------------------- */}
      {cartTotalCount > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:hidden bg-gradient-to-t from-slate-900/40 via-slate-900/20 to-transparent pointer-events-none">
          <div className="pointer-events-auto max-w-md mx-auto">
            <button
              onClick={() => setCartDrawerOpen(true)}
              className="w-full p-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-2xl flex items-center justify-between transition-transform active:scale-[0.98]"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span>{cartTotalCount} items • ${cartGrandTotal.toFixed(2)}</span>
              </div>
              <span className="flex items-center gap-1 text-amber-100">
                <span>View Order</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* RESPONSIVE ITEM CUSTOMIZATION MODAL / BOTTOM SHEET */}
      {/* ------------------------------------------------------------- */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90dvh]">
            {/* Grab bar on mobile */}
            <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto my-2.5 sm:hidden" />

            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Customize: {customizingItem.itemName}
                </h3>
                <span className="text-xs text-amber-600 font-bold">
                  Base: ${customizingItem.price.toFixed(2)}
                </span>
              </div>
              <button
                onClick={() => setCustomizingItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Customization Content */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch] p-4 space-y-4 text-xs">
              {/* Variants Section */}
              {customizingItem.variantsJson && (() => {
                try {
                  const groups: VariantGroup[] = JSON.parse(customizingItem.variantsJson);
                  return groups.map((group) => (
                    <div key={group.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {group.name}
                        </span>
                        {group.required && (
                          <span className="text-[10px] text-amber-600 font-semibold uppercase">
                            Required
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {group.options.map((opt) => {
                          const isSelected = modalVariants[group.name] === opt.name;
                          return (
                            <button
                              key={opt.name}
                              type="button"
                              onClick={() =>
                                setModalVariants((prev) => ({ ...prev, [group.name]: opt.name }))
                              }
                              className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition ${
                                isSelected
                                  ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                    isSelected
                                      ? 'border-amber-600 bg-amber-600 text-white'
                                      : 'border-slate-400'
                                  }`}
                                >
                                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                                </div>
                                <span className="font-medium">{opt.name}</span>
                              </div>
                              <span className="font-mono text-xs">
                                {opt.price > 0 ? `+$${opt.price.toFixed(2)}` : 'Included'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ));
                } catch {
                  return null;
                }
              })()}

              {/* Add-ons Section */}
              {customizingItem.addOnsJson && (() => {
                try {
                  const addOns: AddOnOption[] = JSON.parse(customizingItem.addOnsJson);
                  if (addOns.length === 0) return null;
                  return (
                    <div className="space-y-2">
                      <span className="font-bold text-slate-900 dark:text-white block">
                        Optional Add-ons & Accompaniments
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {addOns.map((ao) => {
                          const isChecked = modalAddOns.includes(ao.name);
                          return (
                            <button
                              key={ao.name}
                              type="button"
                              onClick={() =>
                                setModalAddOns((prev) =>
                                  isChecked
                                    ? prev.filter((n) => n !== ao.name)
                                    : [...prev, ao.name]
                                )
                              }
                              className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition ${
                                isChecked
                                  ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                                    isChecked
                                      ? 'border-amber-600 bg-amber-600 text-white'
                                      : 'border-slate-400'
                                  }`}
                                >
                                  {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                </div>
                                <span className="font-medium">{ao.name}</span>
                              </div>
                              <span className="font-mono text-xs font-semibold">
                                +${ao.price.toFixed(2)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                } catch {
                  return null;
                }
              })()}

              {/* Special Instructions Note */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-900 dark:text-white block">
                  Cooking Notes or Dietary Requests
                </label>
                <textarea
                  rows={2}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="e.g. Dressing on the side, no cilantro, extra hot..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Quantity Picker */}
              <div className="flex items-center justify-between pt-2">
                <span className="font-bold text-slate-900 dark:text-white">Quantity</span>
                <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setModalQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 shadow-xs"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-sm min-w-5 text-center">
                    {modalQuantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Bottom CTA */}
            <div className="px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 shrink-0">
              <button
                type="button"
                onClick={handleAddCustomizedToCart}
                className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-md flex items-center justify-between transition-colors"
              >
                <span>Add to In-Room Order</span>
                <span className="font-mono text-sm">
                  ${(modalCalculatedUnitPrice * modalQuantity).toFixed(2)}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* RESPONSIVE CART & CHECKOUT SLIDE-OVER DRAWER */}
      {/* ------------------------------------------------------------- */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800">
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Room {session?.roomNumber || qrInfo.roomNumber} Tray
                </h3>
              </div>
              <button
                onClick={() => setCartDrawerOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch] p-4 space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
              {cartItemsList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400">
                  <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                  Your in-room ordering tray is empty.
                </div>
              ) : (
                cartItemsList.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          {item.menuItem.itemName}
                        </h4>
                        <span className="font-mono text-amber-600 font-semibold text-xs">
                          ${item.unitPrice.toFixed(2)} each
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg shrink-0">
                        <button
                          onClick={() => updateCartQuantity(item.id, -1)}
                          className="w-6 h-6 rounded bg-white dark:bg-slate-900 flex items-center justify-center font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-xs min-w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.id, 1)}
                          className="w-6 h-6 rounded bg-white dark:bg-slate-900 flex items-center justify-center font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Breakdown of chosen customizations */}
                    {Object.keys(item.selectedVariants).length > 0 && (
                      <div className="text-[10px] text-slate-500">
                        {Object.entries(item.selectedVariants).map(([g, o]) => (
                          <span key={g} className="mr-2">
                            • {g}: <strong className="text-slate-700 dark:text-slate-300">{o}</strong>
                          </span>
                        ))}
                      </div>
                    )}

                    {item.selectedAddOns.length > 0 && (
                      <div className="text-[10px] text-slate-500">
                        Add-ons: <strong className="text-slate-700 dark:text-slate-300">{item.selectedAddOns.join(', ')}</strong>
                      </div>
                    )}

                    {item.notes && (
                      <div className="text-[10px] text-slate-400 italic">
                        Note: "{item.notes}"
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Checkout & Bill Summary */}
            {cartItemsList.length > 0 && (
              <div className="px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3 shrink-0 text-xs">
                {/* Special Instructions & Phone */}
                <div className="space-y-2">
                  <input
                    type="tel"
                    placeholder="Delivery Phone / Mobile (Optional)"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Delivery note (e.g. Leave at door, do not ring)"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Payment Selection */}
                <div className="space-y-1">
                  <span className="font-bold text-[11px] text-slate-700 dark:text-slate-300 block">
                    Payment Method
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CHARGE_TO_ROOM')}
                      className={`py-2 px-2.5 rounded-lg border text-[11px] font-bold text-center transition ${
                        paymentMethod === 'CHARGE_TO_ROOM'
                          ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Room Bill (Folio)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('PAY_ON_DELIVERY')}
                      className={`py-2 px-2.5 rounded-lg border text-[11px] font-bold text-center transition ${
                        paymentMethod === 'PAY_ON_DELIVERY'
                          ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Pay on Delivery
                    </button>
                  </div>
                </div>

                {/* Pricing Summary */}
                <div className="space-y-1 pt-1 text-[11px] border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-mono">${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>In-Room Dining Tax (5%)</span>
                    <span className="font-mono">${cartTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-xs text-slate-900 dark:text-white pt-1 border-t border-slate-200 dark:border-slate-800">
                    <span>Total Bill</span>
                    <span className="font-mono text-amber-600 text-sm">
                      ${cartGrandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={placingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-extrabold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  {placingOrder ? 'Sending to Kitchen...' : `Confirm Order • $${cartGrandTotal.toFixed(2)}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SERVICE REQUEST MODAL */}
      {/* ------------------------------------------------------------- */}
      {serviceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {serviceModal.title}
              </h3>
              <button
                onClick={() => setServiceModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleServiceSubmit} className="space-y-3">
              <textarea
                rows={3}
                required
                value={serviceDescription}
                onChange={(e) => setServiceDescription(e.target.value)}
                placeholder="Any specific requests or timing instructions..."
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
              />

              <button
                type="submit"
                disabled={serviceSubmitting}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs"
              >
                {serviceSubmitting ? 'Sending Request...' : 'Send to Hotel Team'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
