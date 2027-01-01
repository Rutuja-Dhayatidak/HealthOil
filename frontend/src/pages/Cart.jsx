import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../ApiServices/axiosConfig'
import { userService } from '../ApiServices/userService'
import { validateCouponApi } from '../ApiServices/publicShopService'
import { 
  Trash2, Plus, Minus, Tag, ShoppingBag, Truck, Lock, CheckCircle2, 
  Heart, MapPin, Bookmark, Info, Star, ShieldCheck, Search, ChevronDown, 
  Menu, User, ChevronRight, RotateCcw, Shield
} from 'lucide-react'

// Local Assets
import coconutImg from '../assets/CoconutOil.png'

import Navbar from '../components/Navbar'
import AddressMapPicker from '../components/AddressMapPicker'
import { toast } from '../utils/toast'

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i

export default function Cart({ 
  cartItems = [], 
  setCartItems, 
  onBackToShop, 
  directCheckout,
  onAddToCart,
  onBuyNow,
  cartCount,
  onOpenCart,
  onOpenNearbyShops,
  onOpenProfile,
  userLocation
}) {
  const navigate = useNavigate()
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [showAddressPicker, setShowAddressPicker] = useState(false)
  const [directQty, setDirectQty] = useState(() => Math.max(1, Number(cartItems?.[0]?.qty || cartItems?.[0]?.quantity) || 1))
  const [customerProfile, setCustomerProfile] = useState({ name: '', email: '', phone: '', coins: 0, walletBalance: 0 })
  const [useCoins, setUseCoins] = useState(false)
  const [useWallet, setUseWallet] = useState(false)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [activeAddress, setActiveAddress] = useState(null)
  const [orderSuccessInfo, setOrderSuccessInfo] = useState(null)

  // Fetch logged-in customer profile and saved addresses from /auth/me
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    let active = true;
    userService.getUserProfile()
      .then((res) => {
        if (!active || !res?.success || !res.user) return;
        const u = res.user;
        setCustomerProfile({
          name: u.name || '',
          email: u.email || '',
          phone: u.phone || '',
          coins: u.coins ?? 0,
          walletBalance: u.walletBalance ?? 0
        });
        const list = Array.isArray(u.savedAddresses) ? u.savedAddresses : [];
        setSavedAddresses(list);
        if (list.length > 0) {
          const primary = list.find((a) => a.isPrimary) || list[0];
          setActiveAddress({
            id: primary.id,
            name: primary.name || u.name || '',
            tag: primary.label || 'Home',
            line1: primary.line1 || primary.addressText || '',
            line2: primary.line2 || '',
            addressText: primary.addressText || [primary.line1, primary.line2].filter(Boolean).join(', '),
            phone: primary.phone || u.phone || '',
            lat: primary.lat,
            lng: primary.lng
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load customer profile:', err);
      });
    return () => { active = false };
  }, []);

  // Use cartItems only (no mock items), normalizing numeric fields to prevent NaN
  const normalizeDisplayItem = (item, overrideQty) => {
    const safePrice = Number(item.price) || 0;
    const safeMrp = Number(item.mrp) || Math.round(safePrice * 1.2);
    const safeQty = overrideQty !== undefined ? overrideQty : Math.max(1, Number(item.qty || item.quantity) || 1);
    const pctOff = safeMrp > safePrice && safeMrp > 0
      ? Math.round(((safeMrp - safePrice) / safeMrp) * 100)
      : 0;
    return {
      ...item,
      price: safePrice,
      mrp: safeMrp,
      qty: safeQty,
      brand: item.brand || item.brandName || item.storeName || 'Verified Vendor',
      variant: item.variant || item.size || '1 Litre',
      rating: Number(item.rating) || 4.7,
      reviews: Number(item.reviews) || 120,
      delivery: item.delivery || 'Delivery within 15 KM',
      discount: item.discount || (pctOff > 0 ? `${pctOff}% OFF` : ''),
      inStock: true,
      image: item.image || coconutImg
    };
  };

  const displayItems = directCheckout
    ? (cartItems || []).map((item) => normalizeDisplayItem(item, directQty))
    : (cartItems && cartItems.length > 0)
      ? cartItems.map((item) => normalizeDisplayItem(item))
      : [];

  const [suggestedProducts, setSuggestedProducts] = useState([]);

  useEffect(() => {
    if (directCheckout) return
    const fetchRelated = async () => {
      try {
        const { fetchPublicProducts } = await import('../ApiServices/publicShopService');
        const res = await fetchPublicProducts();
        if (res && res.success && res.products && res.products.length > 0) {
          const validProducts = res.products.filter(
            (p) => OBJECT_ID_REGEX.test(String(p.id || '')) && OBJECT_ID_REGEX.test(String(p.vendorId || p.vendor || ''))
          );
          const formatted = validProducts.map((p) => ({
            ...p,
            brand: p.storeName || p.brandName,
            vendorId: p.vendorId || p.vendor,
            variant: p.size,
            qty: 1,
            name: p.name || 'Premium Oil',
            size: p.size || '1 Litre',
            rating: p.rating || 4.5,
            reviews: p.reviews || 50,
            price: p.price,
            mrp: p.mrp || Math.round(p.price * 1.2),
            discount: `${Math.round(((p.mrp || (p.price * 1.2)) - p.price) / (p.mrp || (p.price * 1.2)) * 100)}% OFF`,
            image: p.image || coconutImg
          }));
          setSuggestedProducts(formatted);
        }
      } catch (err) {
        console.error('Failed to load related products', err);
      }
    };
    fetchRelated();
  }, [directCheckout]);

  const handleQtyChange = async (id, variant, amount) => {
    if (!setCartItems) return
    setCartItems(prev => {
      return prev.map(item =>
        (item.id === id && (item.variant === variant || !variant))
          ? { ...item, qty: Math.max(1, item.qty + amount) } 
          : item
      )
    })

    if (localStorage.getItem('token')) {
      try {
        const { updateCartItemAPI } = await import('../ApiServices/cartService')
        await updateCartItemAPI(id, variant, amount)
      } catch (err) {
        console.error('Failed to update qty', err)
      }
    }
  }

  const handleRemoveItem = async (id, variant) => {
    if (!setCartItems) return
    setCartItems(prev => {
      return prev.filter(item => !(item.id === id && (item.variant === variant || !variant)))
    })

    if (localStorage.getItem('token')) {
      try {
        const { removeFromCartAPI } = await import('../ApiServices/cartService')
        await removeFromCartAPI(id, variant)
      } catch (err) {
        console.error('Failed to remove item', err)
      }
    }
  }

  const handleApplyCoupon = async (e) => {
    e.preventDefault()
    setCouponError('')
    const code = couponCode.trim()
    if (!code) return
    const res = await validateCouponApi(code, displayItems, subtotal)
    if (res?.valid) {
      setAppliedCoupon({ code: res.code, discount: res.discount })
    } else {
      setCouponError(res?.message || 'Invalid or expired coupon code.')
    }
  }

  // Calculations (safe against missing/NaN values)
  const subtotal = displayItems.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.qty || item.quantity) || 1), 0)
  const totalMrp = displayItems.reduce((acc, item) => acc + (Number(item.mrp || item.price) || 0) * (Number(item.qty || item.quantity) || 1), 0)
  const couponDiscount = appliedCoupon ? Math.min(Number(appliedCoupon.discount) || 0, Math.max(0, subtotal - 1)) : 0
  const productDiscount = appliedCoupon ? couponDiscount : Math.max(0, Math.round(totalMrp - subtotal))
  const deliveryCharges = 40
  const platformFee = 19
  const payableAfterCoupon = subtotal - couponDiscount + deliveryCharges + platformFee
  const coinsUsed = useCoins ? Math.min(Math.floor(Number(customerProfile.coins) || 0), Math.max(0, payableAfterCoupon - 1)) : 0
  const walletUsed = useWallet ? Math.min(Number(customerProfile.walletBalance) || 0, Math.max(0, payableAfterCoupon - coinsUsed - 1)) : 0
  const totalPayable = Math.max(0, payableAfterCoupon - coinsUsed - walletUsed)
  const coinsEarned = Math.floor(subtotal * 0.05)

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.info('Please login to place an order');
      navigate('/login', {
        state: directCheckout
          ? { checkoutItem: displayItems[0] }
          : { redirectTo: '/cart' }
      });
      return;
    }

    if (displayItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    const hasInvalidProduct = displayItems.some((item) => !OBJECT_ID_REGEX.test(String(item.id || item.productId || '')));
    if (hasInvalidProduct) {
      toast.error('One or more items in your cart are invalid or unavailable. Please remove them and re-add from a shop.');
      return;
    }

    const resolvedAddressText = activeAddress?.addressText || [activeAddress?.line1, activeAddress?.line2].filter(Boolean).join(', ');
    if (!activeAddress || !resolvedAddressText.trim()) {
      toast.error('Please select or add a delivery address before proceeding to payment.');
      setShowAddressPicker(true);
      return;
    }

    const res = await loadRazorpayScript();
    if (!res) {
      toast.error('Razorpay SDK failed to load. Please check your internet connection.');
      return;
    }

    try {
      // 1. Create order on backend (server computes authoritative price from DB)
      const orderData = await axios.post('/orders/create-razorpay-order', {
        items: displayItems,
        couponCode: appliedCoupon?.code || '',
        useCoins,
        useWallet,
        deliveryAddress: activeAddress
      });

      if (!orderData.success) {
        toast.error(orderData.message || 'Server error. Are you sure you are logged in?');
        return;
      }

      // 2. Setup Razorpay options
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'HealthOil',
        description: 'Premium Wellness Products',
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            // 3. Verify payment on backend
            const verifyData = await axios.post('/orders/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              cartItems: displayItems,
              couponCode: appliedCoupon?.code || '',
              useCoins,
              useWallet,
              checkoutMode: directCheckout ? 'buyNow' : 'cart',
              addressId: activeAddress.id,
              deliveryAddress: activeAddress
            });

            if (verifyData.success) {
              if (directCheckout) {
                sessionStorage.removeItem('healthoil_buy_now_item');
              } else if (setCartItems) {
                setCartItems([]);
              }
              toast.success('Payment successful! Your order has been placed.');
              setOrderSuccessInfo({
                orderIds: Array.isArray(verifyData.orders)
                  ? verifyData.orders.map((o) => o.orderId).filter(Boolean)
                  : [],
                itemCount: displayItems.reduce((sum, i) => sum + (Number(i.qty || i.quantity) || 1), 0),
                address: resolvedAddressText
              });
            }
          } catch (err) {
            console.error('Verification failed', err);
            toast.error(err?.message || 'Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: activeAddress.name || customerProfile.name || '',
          email: customerProfile.email || '',
          contact: (activeAddress.phone || customerProfile.phone || '').replace(/[^0-9]/g, '')
        },
        theme: {
          color: '#0f532b'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (err) {
      console.error('Payment initialization error:', err);
      const msg = err?.message || 'Failed to initialize payment.';
      toast.error(msg);
      if (msg.toLowerCase().includes('not authorized') || msg.toLowerCase().includes('token')) {
        navigate('/login', {
          state: directCheckout ? { checkoutItem: displayItems[0] } : { redirectTo: '/cart' }
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#143320] antialiased flex flex-col">

      {/* Emerald & Gold Page Header */}
      <section className="bg-[#143320] text-white border-b border-[#C88D28]/30 py-7 sm:py-9">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-gray-400 mb-3 flex items-center gap-1.5">
            <button type="button" onClick={onBackToShop} className="hover:text-[#C88D28] transition-colors cursor-pointer">
              Home
            </button>
            <span>/</span>
            {directCheckout && (
              <>
                <button type="button" onClick={onOpenCart} className="hover:text-[#C88D28] transition-colors cursor-pointer">
                  Cart
                </button>
                <span>/</span>
              </>
            )}
            <span className="text-[#E3AE3D] font-semibold">{directCheckout ? 'Checkout' : 'Shopping Cart'}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-wide text-white">
                {directCheckout ? (
                  <>Express <span className="text-[#C88D28]">Checkout</span></>
                ) : (
                  <>Your <span className="text-[#C88D28]">Shopping Cart</span></>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 mt-1">
                {directCheckout
                  ? 'Review your item, delivery address, and complete payment securely'
                  : `${displayItems.length} ${displayItems.length === 1 ? 'item' : 'items'} ready for delivery`}
              </p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center gap-2 sm:gap-3 text-xs">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C88D28]/20 border border-[#C88D28]/40 text-[#E3AE3D] font-semibold">
                <span className="w-4 h-4 rounded-full bg-[#C88D28] text-[#143320] text-[10px] font-extrabold flex items-center justify-center">1</span>
                <span>Order Review</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-gray-200 font-medium">
                <span className="w-4 h-4 rounded-full bg-white/15 text-white text-[10px] font-bold flex items-center justify-center">2</span>
                <span>Address</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-gray-200 font-medium">
                <span className="w-4 h-4 rounded-full bg-white/15 text-white text-[10px] font-bold flex items-center justify-center">3</span>
                <span>Payment</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1">

        {displayItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl shadow-sm text-center px-6">
            <div className="w-20 h-20 rounded-full bg-[#FAF7F0] border border-[#C88D28]/30 flex items-center justify-center mb-5">
              <ShoppingBag className="w-9 h-9 text-[#C88D28]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#143320] mb-2">Your cart is empty</h2>
            <p className="text-sm text-gray-600 mb-6 max-w-md">
              Looks like you haven&apos;t added any pure cooking oils to your cart yet.
            </p>
            <button
              type="button"
              onClick={onBackToShop}
              className="px-7 py-3 bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

            {/* LEFT COLUMN */}
            <div className={`${directCheckout ? 'lg:col-span-7' : 'lg:col-span-8'} flex flex-col gap-5`}>

              {/* Direct Checkout Step 1: Delivery Address on Left for Balanced 2-Column Flow */}
              {directCheckout && (
                <div className="bg-[#fdfcf9] border border-[#C88D28]/30 rounded-3xl p-5 sm:p-6 shadow-xs text-left">
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#143320] text-[#E3AE3D] text-xs font-extrabold flex items-center justify-center">
                        1
                      </span>
                      <h2 className="font-serif font-bold text-base text-[#143320]">Delivery Address</h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddressPicker(true)}
                      className="px-3.5 py-1.5 border border-[#143320] text-[#143320] hover:bg-[#143320] hover:text-[#FAF7F0] rounded-xl text-xs font-bold transition-colors bg-white cursor-pointer shrink-0"
                    >
                      {activeAddress ? 'Change Address' : 'Add Address'}
                    </button>
                  </div>

                  {savedAddresses.length > 1 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => setActiveAddress({
                            id: addr.id,
                            name: addr.name || customerProfile.name || 'Customer',
                            tag: addr.label || 'Home',
                            line1: addr.line1 || addr.addressText || '',
                            line2: addr.line2 || '',
                            addressText: addr.addressText || [addr.line1, addr.line2].filter(Boolean).join(', '),
                            phone: addr.phone || customerProfile.phone || '',
                            lat: addr.lat,
                            lng: addr.lng
                          })}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            activeAddress?.id === addr.id
                              ? 'bg-[#143320] text-[#E3AE3D] border-[#143320]'
                              : 'bg-white text-[#143320] border-[#C88D28]/30 hover:border-[#C88D28]'
                          }`}
                        >
                          {addr.label || 'Saved'}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeAddress ? (
                    <div className="bg-[#FAF7F0]/70 border border-[#C88D28]/15 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-sm text-[#143320]">{activeAddress.name || customerProfile.name || 'Customer'}</span>
                          <span className="bg-[#143320] text-[#E3AE3D] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                            {activeAddress.tag}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {activeAddress.addressText || `${activeAddress.line1} ${activeAddress.line2}`}
                        </p>
                      </div>
                      {activeAddress.phone && (
                        <div className="text-xs font-semibold text-[#143320] shrink-0">
                          {activeAddress.phone}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-[#FAF7F0]/70 border border-dashed border-[#C88D28]/40 rounded-2xl p-4 text-xs text-gray-600 flex items-center justify-between gap-3">
                      <span>No delivery address selected yet. Pick your location on the map to continue.</span>
                    </div>
                  )}
                </div>
              )}

              {/* Section Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-serif font-bold text-[#143320] flex items-center gap-2">
                  {directCheckout ? (
                    <span className="w-6 h-6 rounded-full bg-[#143320] text-[#E3AE3D] text-xs font-extrabold flex items-center justify-center">
                      2
                    </span>
                  ) : (
                    <ShoppingBag className="w-4 h-4 text-[#C88D28]" />
                  )}
                  {directCheckout ? 'Order Item' : `Cart Items (${displayItems.length})`}
                </h2>
                {directCheckout && (
                  <button
                    type="button"
                    onClick={() => navigate('/products')}
                    className="text-xs font-bold text-[#143320] hover:text-[#C88D28] underline cursor-pointer"
                  >
                    Browse more oils
                  </button>
                )}
              </div>

              {/* Items List */}
              <div className="flex flex-col gap-4">
                {displayItems.map((item) => directCheckout ? (
                  <article
                    key={`${item.id}-${item.variant || 'std'}`}
                    className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center gap-5 sm:gap-6"
                  >
                    <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl bg-[#FAF7F0] border border-[#C88D28]/20 flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingBag className="w-10 h-10 text-[#C88D28]" />
                      )}
                    </div>

                    <div className="flex-1 w-full text-left">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Verified Seller
                        </span>
                        {item.variant && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#C88D28]/25 text-[#143320] text-[11px] font-semibold">
                            {item.variant}
                          </span>
                        )}
                      </div>

                      <h2 className="font-bold text-lg text-[#143320] leading-snug">{item.name}</h2>
                      {item.brand && (
                        <p className="text-xs text-gray-600 font-medium mt-0.5">Sold by <span className="text-[#143320] font-semibold">{item.brand}</span></p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3.5 border-t border-[#C88D28]/15">
                        {/* Quantity Adjuster */}
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-500 font-medium">Quantity:</span>
                          <div className="inline-flex items-center bg-white border border-[#C88D28]/35 rounded-xl p-0.5 shadow-2xs">
                            <button
                              type="button"
                              onClick={() => setDirectQty(q => Math.max(1, q - 1))}
                              className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#143320] rounded-lg transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-[#143320]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setDirectQty(q => q + 1)}
                              className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#143320] rounded-lg transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="text-xs text-gray-500">₹{item.price} each</span>
                          <span className="text-xl font-extrabold text-[#143320]">₹{(item.price * item.qty).toLocaleString()}</span>
                          {item.mrp > item.price && (
                            <span className="text-xs text-gray-400 line-through">₹{(item.mrp * item.qty).toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div
                    key={`${item.id}-${item.variant}`}
                    className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row items-center gap-6 relative transition-all hover:border-[#C88D28]/60"
                  >
                    {/* Left: Product Image */}
                    <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl bg-[#FAF7F0] border border-[#C88D28]/15 flex items-center justify-center p-2 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain drop-shadow-xs"
                      />
                    </div>

                    {/* Middle: Details */}
                    <div className="flex-1 flex flex-col justify-between self-stretch text-left">
                      <div>
                        <h3 className="font-bold text-base text-[#143320] leading-snug">
                          {item.name}
                        </h3>

                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-600 font-medium">By {item.brand}</span>
                          <div className="flex items-center gap-1 text-emerald-700 text-[11px] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-700 text-white" />
                            <span>Verified Seller</span>
                          </div>
                        </div>

                        <p className="text-xs text-gray-500 mt-1">{item.variant}</p>

                        <div className="flex items-center gap-1.5 mt-1.5">
                          <div className="flex items-center text-amber-400 text-xs">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </div>
                          <span className="text-xs text-gray-500 font-medium">
                            {item.rating} ({item.reviews})
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-700">
                        <Truck className="w-4 h-4 text-[#C88D28] shrink-0" />
                        <span>Delivery by <span className="font-bold text-[#143320]">{item.delivery.replace('Delivery by ', '')}</span></span>
                      </div>
                    </div>

                    {/* Right Column: Pricing & Quantity/Actions */}
                    <div className="flex flex-row sm:flex-col justify-between items-end w-full sm:w-auto shrink-0 gap-4 sm:gap-2 self-stretch sm:min-w-[160px]">

                      <div className="text-left sm:text-right">
                        <div className="text-xl font-extrabold text-[#143320]">
                          ₹{item.price}
                        </div>
                        <div className="flex items-center sm:justify-end gap-1.5 text-xs mt-0.5">
                          <span className="text-gray-400 line-through font-normal">₹{item.mrp}</span>
                          <span className="text-emerald-700 font-bold">{item.discount}</span>
                        </div>
                        <div className="flex items-center sm:justify-end gap-1 mt-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                          <span className="text-[11px] font-semibold text-emerald-700">In Stock</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2.5">
                        <div className="inline-flex items-center bg-white border border-[#C88D28]/30 rounded-xl p-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.id, item.variant, -1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#143320] rounded-lg transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-[#143320]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.id, item.variant, 1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#143320] rounded-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id, item.variant)}
                            className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer bg-transparent border-none p-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                ))}
              </div>

              {!directCheckout && suggestedProducts.length > 0 && (
              <div className="mt-2">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-base font-serif font-bold text-[#143320]">You may also like</h3>
                  <button
                    type="button"
                    onClick={() => navigate('/products')}
                    className="text-xs font-bold text-[#143320] hover:text-[#C88D28] hover:underline cursor-pointer bg-transparent border-none"
                  >
                    View all
                  </button>
                </div>

                <div className="relative">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {suggestedProducts.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#fdfcf9] border border-[#C88D28]/20 rounded-2xl p-3.5 flex flex-col justify-between relative group hover:border-[#C88D28]/60 hover:shadow-md transition-all text-left"
                      >
                        <div className="w-full h-28 rounded-xl bg-[#FAF7F0]/70 flex items-center justify-center mb-2.5 p-2">
                          <img src={p.image} alt={p.name} className="h-full object-contain" />
                        </div>

                        <div>
                          <h4 className="font-bold text-xs text-[#143320] truncate">{p.name}</h4>
                          <p className="text-[11px] text-gray-500 mt-0.5">{p.size}</p>

                          <div className="flex items-center gap-1 mt-1 text-[11px]">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span className="font-semibold text-gray-700">{p.rating}</span>
                            <span className="text-gray-400">({p.reviews})</span>
                          </div>

                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-[#143320]">₹{p.price}</span>
                            <span className="text-[10px] text-gray-400 line-through">₹{p.mrp}</span>
                            <span className="text-[10px] text-emerald-700 font-bold">{p.discount}</span>
                          </div>

                          <button
                            type="button"
                            disabled={p.inStock === false}
                            onClick={() => onAddToCart(p)}
                            className="w-full mt-3 py-1.5 rounded-xl border border-[#143320] text-[#143320] hover:bg-[#FAF7F0] text-xs font-bold transition-all cursor-pointer bg-white"
                          >
                            Add to Cart
                          </button>
                          <button
                            type="button"
                            disabled={p.inStock === false}
                            onClick={() => onBuyNow(p)}
                            className="w-full mt-1.5 py-1.5 rounded-xl bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] text-xs font-bold transition-colors cursor-pointer"
                          >
                            Buy Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>)}

              {/* Direct Checkout Step 3: Payment Method Info */}
              {directCheckout && (
                <div className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-5 sm:p-6 shadow-xs text-left">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#143320] text-[#E3AE3D] text-xs font-extrabold flex items-center justify-center">
                        3
                      </span>
                      <h2 className="font-serif font-bold text-base text-[#143320]">Payment Method</h2>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      <Lock className="w-3 h-3" /> 256-bit Encrypted
                    </span>
                  </div>

                  <div className="bg-[#FAF7F0]/70 border border-[#C88D28]/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#143320]">Razorpay Secure Checkout</p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Pay seamlessly via UPI, Credit/Debit Cards, Netbanking, or Wallets.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#C88D28]/25 text-[10px] font-bold text-[#143320]">UPI</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#C88D28]/25 text-[10px] font-bold text-[#143320]">CARDS</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#C88D28]/25 text-[10px] font-bold text-[#143320]">NETBANKING</span>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: Address (Cart), Coupon, Order Summary */}
            <div className={`${directCheckout ? 'lg:col-span-5' : 'lg:col-span-4'} flex flex-col gap-4 lg:sticky lg:top-6`}>

              {/* 1. Delivery Address Card (shown in Cart mode; in Express Checkout it's Step 1 on the left) */}
              {!directCheckout && (
                <div className="bg-[#fdfcf9] border border-[#C88D28]/30 rounded-3xl p-5 shadow-xs text-left">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#FAF7F0] border border-[#C88D28]/30 flex items-center justify-center">
                        <MapPin className="w-3.5 h-3.5 text-[#C88D28]" />
                      </div>
                      <h3 className="font-bold text-sm text-[#143320]">Delivery Address</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddressPicker(true)}
                      className="px-3.5 py-1.5 border border-[#143320] text-[#143320] hover:bg-[#143320] hover:text-[#FAF7F0] rounded-xl text-xs font-bold transition-colors bg-white cursor-pointer shrink-0"
                    >
                      {activeAddress ? 'Change' : 'Add'}
                    </button>
                  </div>

                  {savedAddresses.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => setActiveAddress({
                            id: addr.id,
                            name: addr.name || customerProfile.name || 'Customer',
                            tag: addr.label || 'Home',
                            line1: addr.line1 || addr.addressText || '',
                            line2: addr.line2 || '',
                            addressText: addr.addressText || [addr.line1, addr.line2].filter(Boolean).join(', '),
                            phone: addr.phone || customerProfile.phone || '',
                            lat: addr.lat,
                            lng: addr.lng
                          })}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                            activeAddress?.id === addr.id
                              ? 'bg-[#143320] text-[#E3AE3D] border-[#143320]'
                              : 'bg-white text-[#143320] border-[#C88D28]/30 hover:border-[#C88D28]'
                          }`}
                        >
                          {addr.label || 'Saved'}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeAddress ? (
                    <div className="bg-[#FAF7F0]/70 border border-[#C88D28]/15 rounded-2xl p-3.5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[#143320]">{activeAddress.name || customerProfile.name || 'Customer'}</span>
                        <span className="bg-[#143320] text-[#E3AE3D] text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {activeAddress.tag}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {activeAddress.addressText || `${activeAddress.line1} ${activeAddress.line2}`}<br />
                        {activeAddress.phone && (
                          <span className="font-semibold text-[#143320]">{activeAddress.phone}</span>
                        )}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-[#FAF7F0]/70 border border-dashed border-[#C88D28]/40 rounded-2xl p-3.5 text-xs text-gray-600">
                      No delivery address selected. Click Add to pick your location.
                    </div>
                  )}
                </div>
              )}

              {/* 2. Coupon Card */}
              <div className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-5 shadow-xs text-left">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#FAF7F0] border border-[#C88D28]/30 flex items-center justify-center">
                      <Tag className="w-3.5 h-3.5 text-[#C88D28]" />
                    </div>
                    <h3 className="font-bold text-sm text-[#143320]">Apply Coupon</h3>
                  </div>
                  <span className="text-[10px] font-semibold text-[#C88D28] uppercase tracking-wider">Try HELTHOIL</span>
                </div>

                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 bg-white border border-[#C88D28]/30 rounded-xl px-3.5 py-2.5 text-xs text-[#143320] placeholder-gray-400 outline-none focus:border-[#143320] transition-all"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] rounded-xl text-xs font-bold transition-colors cursor-pointer border-none"
                  >
                    Apply
                  </button>
                </form>

                {couponError && (
                  <p className="text-[11px] text-rose-500 font-medium mt-2">{couponError}</p>
                )}
                {appliedCoupon && (
                  <div className="mt-2.5 flex items-center justify-between gap-2 bg-emerald-50/70 border border-emerald-200/70 rounded-xl px-3 py-2">
                    <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Coupon {appliedCoupon.code} applied! Saved ₹{appliedCoupon.discount}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null)
                        setCouponCode('')
                        setCouponError('')
                      }}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:underline shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Order Summary Card */}
              <div className="bg-[#fdfcf9] border border-[#C88D28]/35 rounded-3xl p-5 shadow-md text-left">
                <h3 className="font-serif font-bold text-base text-[#143320] mb-4 pb-2.5 border-b border-[#C88D28]/15">
                  Price Summary
                </h3>

                <div className="space-y-3 text-xs text-gray-600">
                  <div className="flex justify-between items-center">
                    <span>Subtotal ({displayItems.length} {displayItems.length === 1 ? 'item' : 'items'})</span>
                    <span className="font-semibold text-[#143320]">₹{subtotal.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between items-center text-emerald-700 font-medium">
                    <span>Product Discount</span>
                    <span>-₹{productDiscount}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <span>Delivery Charges</span>
                      <Info className="w-3 h-3 text-gray-400" />
                    </div>
                    <span className="font-semibold text-[#143320]">₹{deliveryCharges}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <span>Platform Fee</span>
                      <Info className="w-3 h-3 text-gray-400" />
                    </div>
                    <span className="font-semibold text-[#143320]">₹{platformFee}</span>
                  </div>

                  {coinsUsed > 0 && (
                    <div className="flex justify-between items-center text-emerald-700 font-medium">
                      <span>HealthCoins Redeemed</span>
                      <span>-₹{coinsUsed}</span>
                    </div>
                  )}

                  {walletUsed > 0 && (
                    <div className="flex justify-between items-center text-emerald-700 font-medium">
                      <span>Wallet Balance Applied</span>
                      <span>-₹{walletUsed}</span>
                    </div>
                  )}
                </div>

                {(customerProfile.coins > 0 || customerProfile.walletBalance > 0) && (
                  <div className="mt-4 pt-3 border-t border-[#C88D28]/15 space-y-2">
                    {customerProfile.coins > 0 && (
                      <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                        <span className="flex items-center gap-2 text-[#143320] font-semibold">
                          <input
                            type="checkbox"
                            checked={useCoins}
                            onChange={(e) => setUseCoins(e.target.checked)}
                            className="accent-[#143320] w-4 h-4 cursor-pointer"
                          />
                          Use HealthCoins ({customerProfile.coins} available)
                        </span>
                        <span className="text-emerald-700 font-bold">1 Coin = ₹1</span>
                      </label>
                    )}
                    {customerProfile.walletBalance > 0 && (
                      <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                        <span className="flex items-center gap-2 text-[#143320] font-semibold">
                          <input
                            type="checkbox"
                            checked={useWallet}
                            onChange={(e) => setUseWallet(e.target.checked)}
                            className="accent-[#143320] w-4 h-4 cursor-pointer"
                          />
                          Use Wallet (₹{customerProfile.walletBalance})
                        </span>
                      </label>
                    )}
                  </div>
                )}

                <div className="border-t border-[#C88D28]/20 my-4 pt-3.5 flex justify-between items-center">
                  <span className="font-extrabold text-sm text-[#143320]">Total Payable</span>
                  <span className="font-extrabold text-2xl text-[#143320]">₹{totalPayable.toLocaleString()}</span>
                </div>

                {coinsEarned > 0 && (
                  <p className="text-[11px] text-[#8a6b32] font-semibold mb-3">
                    You will earn +{coinsEarned} HealthCoins (5%) on this order
                  </p>
                )}

                {productDiscount > 0 && (
                  <div className="mb-4 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>You save ₹{productDiscount} on this order</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-gradient-to-r from-[#E3AE3D] to-[#C88D28] hover:from-[#e5c158] hover:to-[#cfa754] text-[#143320] font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-[#C88D28]/20 flex items-center justify-center gap-2 cursor-pointer transition-all border-none"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{directCheckout ? 'Continue to Payment' : 'Proceed to Checkout'}</span>
                </button>

                <div className="flex items-center justify-center gap-1.5 text-gray-500 text-[11px] font-medium mt-3.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C88D28]" />
                  <span>100% Secure Razorpay Payments</span>
                </div>
              </div>

              {/* 4. Trust Badges Row */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-[#fdfcf9] border border-[#C88D28]/20 rounded-2xl p-3 flex flex-col items-center justify-center gap-1">
                  <ShieldCheck className="w-5 h-5 text-[#C88D28]" />
                  <span className="text-[10px] font-bold text-[#143320] leading-tight">Secure<br />Payments</span>
                </div>

                <div className="bg-[#fdfcf9] border border-[#C88D28]/20 rounded-2xl p-3 flex flex-col items-center justify-center gap-1">
                  <RotateCcw className="w-5 h-5 text-[#C88D28]" />
                  <span className="text-[10px] font-bold text-[#143320] leading-tight">Easy<br />Returns</span>
                </div>

                <div className="bg-[#fdfcf9] border border-[#C88D28]/20 rounded-2xl p-3 flex flex-col items-center justify-center gap-1">
                  <CheckCircle2 className="w-5 h-5 text-[#C88D28]" />
                  <span className="text-[10px] font-bold text-[#143320] leading-tight">Verified<br />Sellers</span>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Address Picker Modal */}
      {showAddressPicker && (
        <AddressMapPicker
          defaultName={customerProfile.name || ''}
          defaultPhone={customerProfile.phone || ''}
          onClose={() => setShowAddressPicker(false)}
          onSave={async (newAddress) => {
            const resolvedName = newAddress.name || customerProfile.name || 'Customer';
            const resolvedPhone = newAddress.phone || customerProfile.phone || '';
            const nextAddr = {
              id: newAddress.id || `addr-${Date.now()}`,
              name: resolvedName,
              tag: newAddress.label || 'Home',
              line1: newAddress.line1 || '',
              line2: newAddress.line2 || '',
              addressText: newAddress.addressText || newAddress.details,
              phone: resolvedPhone,
              alternatePhone: newAddress.alternatePhone || '',
              houseNo: newAddress.houseNo || '',
              roadArea: newAddress.roadArea || '',
              landmark: newAddress.landmark || '',
              city: newAddress.city || '',
              state: newAddress.state || '',
              pincode: newAddress.pincode || '',
              lat: newAddress.lat,
              lng: newAddress.lng
            };

            setActiveAddress(nextAddr);
            setShowAddressPicker(false);

            if (localStorage.getItem('token')) {
              try {
                const res = await userService.saveUserAddress({
                  id: nextAddr.id,
                  label: nextAddr.tag,
                  name: resolvedName,
                  phone: resolvedPhone,
                  alternatePhone: nextAddr.alternatePhone,
                  houseNo: nextAddr.houseNo,
                  roadArea: nextAddr.roadArea,
                  landmark: nextAddr.landmark,
                  city: nextAddr.city,
                  state: nextAddr.state,
                  pincode: nextAddr.pincode,
                  addressText: nextAddr.addressText,
                  line1: nextAddr.line1,
                  line2: nextAddr.line2,
                  lat: nextAddr.lat,
                  lng: nextAddr.lng,
                  isPrimary: Boolean(newAddress.isPrimary) || savedAddresses.length === 0
                });
                if (res?.success && Array.isArray(res.savedAddresses)) {
                  setSavedAddresses(res.savedAddresses);
                }
              } catch (err) {
                console.error('Failed to persist address to profile:', err);
              }
            }
          }}
        />
      )}

      {/* Trust Banner (5 Pillars) */}
      <footer className="w-full bg-[#143320] text-[#FAF7F0] border-t border-[#C88D28]/30 py-7 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-5 gap-6 text-left">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-[#C88D28]/30 shrink-0 text-[#C88D28]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-white">Verified Sellers</span>
              <span className="block text-[10px] text-gray-300 mt-0.5">Trusted &amp; verified sellers</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-[#C88D28]/30 shrink-0 text-[#C88D28]">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-white">Quality Guaranteed</span>
              <span className="block text-[10px] text-gray-300 mt-0.5">100% pure &amp; natural oils</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-[#C88D28]/30 shrink-0 text-[#C88D28]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-white">Fast Delivery</span>
              <span className="block text-[10px] text-gray-300 mt-0.5">On time, every time</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-[#C88D28]/30 shrink-0 text-[#C88D28]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-white">Secure Payments</span>
              <span className="block text-[10px] text-gray-300 mt-0.5">100% safe &amp; secure</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-[#C88D28]/30 shrink-0 text-[#C88D28]">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-xs font-bold text-white">Easy Returns</span>
              <span className="block text-[10px] text-gray-300 mt-0.5">Hassle-free returns</span>
            </div>
          </div>

        </div>
      </footer>

      {/* Order Placed Confirmation Dialog */}
      {orderSuccessInfo && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-[#E3AE3D]/30 text-center">
            <div className="bg-gradient-to-br from-[#014D3A] to-[#002F24] px-6 py-7 text-white border-b-2 border-[#E3AE3D]">
              <div className="w-16 h-16 rounded-full bg-white/15 border border-[#E3AE3D]/50 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-9 h-9 text-[#E3AE3D]" />
              </div>
              <h3 className="font-serif text-2xl font-bold">Order Placed Successfully!</h3>
              <p className="text-xs text-[#C7D8CD] mt-1">
                Thank you for choosing pure, freshly pressed oils from HealthOil.
              </p>
            </div>
            <div className="p-6 space-y-4 text-left">
              <div className="bg-[#FAF6EC] border border-[#E3AE3D]/25 rounded-2xl p-4 space-y-1.5 text-xs">
                {orderSuccessInfo.orderIds?.length > 0 && (
                  <p className="text-[#002F24]">
                    <span className="font-bold">Order ID:</span>{' '}
                    <span className="font-extrabold">{orderSuccessInfo.orderIds.join(', ')}</span>
                  </p>
                )}
                <p className="text-[#4B6354]">
                  <span className="font-bold text-[#002F24]">Items:</span> {orderSuccessInfo.itemCount} item(s)
                </p>
                {orderSuccessInfo.address && (
                  <p className="text-[#4B6354] line-clamp-2">
                    <span className="font-bold text-[#002F24]">Delivering to:</span> {orderSuccessInfo.address}
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOrderSuccessInfo(null);
                    navigate('/products');
                  }}
                  className="flex-1 py-3 rounded-xl border border-[#143320]/20 text-[#143320] font-bold text-xs hover:bg-[#FAF7F0] transition-colors cursor-pointer bg-white"
                >
                  Continue Shopping
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOrderSuccessInfo(null);
                    navigate('/profile?tab=orders');
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#002F24] hover:bg-[#014D3A] text-white font-bold text-xs transition-colors cursor-pointer border-none shadow-md"
                >
                  View My Orders
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
