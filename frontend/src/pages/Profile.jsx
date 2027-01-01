import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, User, Mail, Phone, MapPin, Package, Award, Wallet, CreditCard, ChevronRight, LogOut, ShieldAlert, Loader2, Truck, Search, CheckCircle2, Store, Calendar, Tag, ShieldCheck, CheckCircle, RotateCcw, XCircle, X, Star } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { userService } from '../ApiServices/userService'
import { validateTextField, sanitizePlainText } from '../lib/validation'
import { orderService } from '../ApiServices/orderService'
import { reviewService } from '../ApiServices/reviewService'
import AddressMapPicker from '../components/AddressMapPicker'
import { toast } from '../utils/toast'

export default function Profile({ cartCount, onOpenCart, onOpenNearbyShops, onOpenProfile, onBackToHome, userLocation }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const validTabs = ['profile', 'orders', 'track_order', 'addresses', 'wallet']
  const paramTab = searchParams.get('tab')
  const [activeTab, setActiveTabState] = useState(validTabs.includes(paramTab) ? paramTab : 'profile')

  useEffect(() => {
    const nextTab = searchParams.get('tab')
    if (nextTab && validTabs.includes(nextTab)) {
      setActiveTabState(nextTab)
    } else if (!nextTab) {
      setActiveTabState('profile')
    }
  }, [searchParams])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showAddressPicker, setShowAddressPicker] = useState(false)
  const [trackOrderId, setTrackOrderId] = useState(searchParams.get('orderId') || '')
  const [trackOrderResult, setTrackOrderResult] = useState(null)
  const [trackingLoading, setTrackingLoading] = useState(false)

  const setActiveTab = (nextTab, orderIdOverride) => {
    setActiveTabState(nextTab)
    const nextParams = new URLSearchParams(searchParams)
    if (nextTab === 'profile') {
      nextParams.delete('tab')
    } else {
      nextParams.set('tab', nextTab)
    }
    if (orderIdOverride !== undefined) {
      if (orderIdOverride) nextParams.set('orderId', orderIdOverride)
      else nextParams.delete('orderId')
    } else if (nextTab !== 'track_order') {
      nextParams.delete('orderId')
    }
    setSearchParams(nextParams, { replace: true })
  }

  useEffect(() => {
    const t = searchParams.get('tab')
    if (validTabs.includes(t) && t !== activeTab) {
      setActiveTabState(t)
    }
    const oid = searchParams.get('orderId')
    if (t === 'track_order' && oid) {
      setTrackOrderId(oid)
      setTrackingLoading(true)
      orderService.trackOrder(oid)
        .then((res) => {
          if (res.success) setTrackOrderResult(res.order)
        })
        .catch((err) => setTrackOrderResult({ error: err.message || 'Order not found' }))
        .finally(() => setTrackingLoading(false))
    }
  }, [])
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    coins: 0,
    walletBalance: 0,
    walletTransactions: [],
    joinDate: ''
  })

  const [userOrders, setUserOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  // Review state
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewOrder, setReviewOrder] = useState(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }
      
      try {
        const res = await userService.getUserProfile();
        if (res.success) {
          setUserProfile(prev => ({
            ...prev,
            name: res.user.name,
            email: res.user.email,
            phone: res.user.phone,
            coins: res.user.coins ?? 0,
            walletBalance: res.user.walletBalance ?? 0,
            walletTransactions: Array.isArray(res.user.walletTransactions) ? res.user.walletTransactions : [],
            joinDate: new Date(res.user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          }));
          if (Array.isArray(res.user.savedAddresses)) {
            setAddresses(res.user.savedAddresses);
          }
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
        }
      } catch (err) {
        setIsLoggedIn(false);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchOrders = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      setOrdersLoading(true);
      try {
        const res = await orderService.getUserOrders();
        if (res.success) {
          setUserOrders(res.orders);
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchProfile();
    fetchOrders();
  }, []);

  const [editMode, setEditMode] = useState(false)
  const [tempName, setTempName] = useState('')
  const [tempEmail, setTempEmail] = useState('')
  const [tempPhone, setTempPhone] = useState('')
  const [profileErrors, setProfileErrors] = useState({})
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSubmitError, setProfileSubmitError] = useState('')

  // Saved Addresses (loaded from /auth/me)
  const [addresses, setAddresses] = useState([])

  // Return modal state
  const [showReturnModal, setShowReturnModal] = useState(false)
  const [returnOrder, setReturnOrder] = useState(null)
  const [returnReason, setReturnReason] = useState('Damaged / Leaking Bottle')
  const [returnDetails, setReturnDetails] = useState('')
  const [submittingReturn, setSubmittingReturn] = useState(false)
  const [returnError, setReturnError] = useState('')

  // Cancel modal state
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('Ordered by mistake')
  const [cancellingOrder, setCancellingOrder] = useState(false)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    if (showReturnModal || showCancelModal || showReviewModal) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = 'unset'
      }
    }
  }, [showReturnModal, showCancelModal, showReviewModal])

  // Order history (Fetched from API)
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL')

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setProfileSubmitError('')
    const errors = {}
    const cleanName = tempName.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim()
    const cleanEmail = tempEmail.trim().toLowerCase()
    const cleanPhone = tempPhone.replace(/(?!^\+)[^\d]/g, '')
    const phoneDigits = cleanPhone.replace(/\D/g, '')

    if (cleanName.length < 2 || cleanName.length > 100) {
      errors.name = 'Full name must be between 2 and 100 characters.'
    } else if (!/^[A-Za-z\s.'-]+$/.test(cleanName)) {
      errors.name = 'Full name can only contain letters, spaces, dots, and hyphens.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address.'
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.phone = 'Please enter a valid 10 to 15 digit phone number.'
    }

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors)
      return
    }

    setProfileErrors({})
    setSavingProfile(true)
    try {
      const res = await userService.updateUserProfile({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone
      })
      if (res?.success && res.user) {
        setUserProfile(prev => ({
          ...prev,
          name: res.user.name,
          email: res.user.email,
          phone: res.user.phone
        }))
        setEditMode(false)
      }
    } catch (err) {
      setProfileSubmitError(err?.message || 'Failed to update profile. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    const cleanId = trackOrderId.trim();
    if (!cleanId) return;
    setActiveTab('track_order', cleanId);
    setTrackingLoading(true);
    setTrackOrderResult(null);
    try {
      const res = await orderService.trackOrder(cleanId);
      if (res.success) {
        setTrackOrderResult(res.order);
      }
    } catch (err) {
      setTrackOrderResult({ error: err.message || 'Order not found' });
    } finally {
      setTrackingLoading(false);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsLoggedIn(false)
    navigate('/login')
  }

  const handleOpenReview = (order) => {
    setReviewOrder(order)
    setReviewRating(5)
    setReviewComment('')
    setShowReviewModal(true)
  }

  const handleOpenReturn = (order) => {
    setReturnOrder(order)
    setReturnReason('Damaged / Leaking Bottle')
    setReturnDetails('')
    setReturnError('')
    setShowReturnModal(true)
  }

  const handleSubmitReturn = async (e) => {
    e.preventDefault()
    if (!returnOrder) return
    const cleanReason = returnReason.trim()
    const cleanDetails = returnDetails.trim()
    if (cleanReason.length < 3) {
      setReturnError('Please select or enter a return reason.')
      return
    }
    setReturnError('')
    setSubmittingReturn(true)
    try {
      const res = await orderService.requestReturn(returnOrder._id, {
        reason: cleanReason,
        details: cleanDetails
      })
      if (res?.success && res.order) {
        setUserOrders((prev) =>
          prev.map((o) => (o._id === res.order._id ? { ...o, status: res.order.status, returnRequest: res.order.returnRequest } : o))
        )
        setShowReturnModal(false)
      } else {
        setReturnError(res?.message || 'Could not submit return request.')
      }
    } catch (err) {
      setReturnError(err?.message || 'Failed to submit return request.')
    } finally {
      setSubmittingReturn(false)
    }
  }

  const handleOpenCancel = (order) => {
    setCancelOrderTarget(order)
    setCancelReason('Ordered by mistake')
    setCancelError('')
    setShowCancelModal(true)
  }

  const handleConfirmCancelOrder = async (e) => {
    e.preventDefault()
    if (!cancelOrderTarget) return
    setCancelError('')
    setCancellingOrder(true)
    try {
      const res = await orderService.cancelOrder(cancelOrderTarget._id, {
        reason: cancelReason.trim() || 'Cancelled by customer'
      })
      if (res?.success && res.order) {
        setUserOrders((prev) =>
          prev.map((o) => (o._id === res.order._id ? { ...o, status: res.order.status } : o))
        )
        if (Number(res.refundedAmount) > 0) {
          setUserProfile((prev) => ({
            ...prev,
            walletBalance: (Number(prev.walletBalance) || 0) + Number(res.refundedAmount)
          }))
        }
        setShowCancelModal(false)
      } else {
        setCancelError(res?.message || 'Could not cancel order.')
      }
    } catch (err) {
      setCancelError(err?.message || 'Failed to cancel order.')
    } finally {
      setCancellingOrder(false)
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!reviewOrder) return
    const ratingNum = Number(reviewRating)
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      toast.error('Please select a rating between 1 and 5 stars.')
      return
    }
    const commentErr = validateTextField(reviewComment, 'Review comment', { required: true, min: 2, max: 500, allowNewlines: true })
    if (commentErr) {
      toast.error(commentErr)
      return
    }
    setSubmittingReview(true)
    try {
      const data = await reviewService.submitReview({
        vendorId: reviewOrder.vendor._id,
        orderId: reviewOrder._id,
        productName: reviewOrder.items?.[0]?.productName || 'Order Items',
        rating: ratingNum,
        comment: sanitizePlainText(reviewComment, true)
      })
      if (data.success) {
        setShowReviewModal(false)
        toast.success('Review submitted successfully!')
      } else {
        toast.error(data.message || 'Error submitting review')
      }
    } catch (err) {
      toast.error(err.message || 'Error submitting review')
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#E3AE3D] animate-spin mb-4" />
        <p className="text-[#002F24] font-bold">Loading Profile...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#15251F] font-sans selection:bg-[#E3AE3D] selection:text-[#002F24] text-left animate-landing">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Navigation back */}
        <button 
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-[#002F24] transition-colors mb-6 cursor-pointer group border-none bg-transparent"
        >
          <ArrowLeft className="w-4 h-4 text-[#E3AE3D] group-hover:-translate-x-0.5 transition-transform" />
          Back to Homepage
        </button>

        {/* Outer frame layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left panel: Quick Profile Info Card */}
          <div className="lg:col-span-4 bg-white border border-[#E3AE3D]/15 rounded-none p-6 shadow-sm sticky top-6 z-20">
            <div className="flex flex-col items-center text-center">
              {/* Profile Avatar Frame */}
              <div className="w-24 h-24 rounded-full bg-[#FAF7F0] border-2 border-[#E3AE3D]/20 flex items-center justify-center text-[#002F24] relative shadow-inner mb-4">
                <span className="font-serif text-3xl font-bold uppercase">{userProfile.name ? userProfile.name.charAt(0) : '?'}</span>
                <span className="absolute bottom-0 right-1 text-base">🟢</span>
              </div>

              {/* Name & Joining details */}
              <h2 className="text-xl font-serif font-bold text-[#002F24] leading-snug">{userProfile.name || 'Guest User'}</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Customer Profile</p>
              <p className="text-[11px] text-gray-500 mt-0.5">{userProfile.joinDate ? `Member since ${userProfile.joinDate}` : 'Not registered'}</p>

              {/* Wallet and coins widgets row */}
              <div className="grid grid-cols-2 gap-3 w-full border-t border-b border-gray-100 py-4 my-5">
                <div className="bg-[#FAF6EC] border border-gray-100 p-2.5 rounded-xl text-left">
                  <div className="flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-[#E3AE3D]" />
                    <span className="text-[9px] text-gray-400 font-bold uppercase">Wallet</span>
                  </div>
                  <span className="block font-serif font-extrabold text-[#002F24] text-base mt-1">₹{userProfile.walletBalance}</span>
                </div>
                <div className="bg-[#FAF6EC] border border-gray-100 p-2.5 rounded-xl text-left">
                  <div className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#E3AE3D]" />
                    <span className="text-[9px] text-gray-400 font-bold uppercase">Coins</span>
                  </div>
                  <span className="block font-serif font-extrabold text-[#002F24] text-base mt-1">{userProfile.coins}</span>
                </div>
              </div>

              {/* Vertical Tabs Navigation Links */}
              <div className="flex flex-col gap-1 w-full text-left">
                {[
                  { id: 'profile', label: 'My Account Info', icon: User },
                  { id: 'orders', label: 'Order History', icon: Package },
                  { id: 'track_order', label: 'Track Order', icon: Truck },
                  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
                  { id: 'wallet', label: 'Payment Methods', icon: CreditCard }
                ].map(tab => {
                  const Icon = tab.icon
                  const isSelected = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all border-none cursor-pointer ${
                        isSelected 
                          ? 'bg-[#002F24] text-white' 
                          : 'bg-transparent text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isSelected ? 'text-[#E3AE3D]' : 'text-gray-400'}`} />
                        <span>{tab.label}</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  )
                })}
                
                {isLoggedIn && (
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all border-none cursor-pointer bg-red-50 text-red-600 hover:bg-red-100 mt-4"
                  >
                    <div className="flex items-center gap-3">
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </div>
                  </button>
                )}
              </div>

            </div>
          </div>

          {/* Right panel: Active Tab Content display */}
          <div className="lg:col-span-8 bg-white border border-[#E3AE3D]/15 rounded-none p-6 shadow-sm min-h-[460px]">
            
            {!isLoggedIn ? (
              <div className="flex flex-col items-center justify-center h-full max-w-sm mx-auto text-center py-10">
                <div className="w-16 h-16 bg-[#FAF6EC] rounded-full flex items-center justify-center mb-4">
                  <ShieldAlert className="w-8 h-8 text-[#E3AE3D]" />
                </div>
                <h3 className="text-xl font-serif font-bold text-[#002F24] mb-2">Login to HealthOil</h3>
                <p className="text-xs text-gray-500 mb-6">Please login to view and manage your profile, orders, and addresses.</p>
                <Link to="/login" className="w-full inline-block py-3 mt-2 bg-[#002F24] hover:bg-[#014D3A] text-white text-sm font-bold rounded-xl transition-all shadow-md cursor-pointer border-none no-underline">
                  Go to Login Page
                </Link>
              </div>
            ) : (
              <>
            {/* Tab: My Account Info */}
            {activeTab === 'profile' && (
              <div>
                <h3 className="text-lg font-serif font-bold text-[#002F24] border-b border-gray-100 pb-3 mb-6">Account Information</h3>
                
                {!editMode ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center gap-4 bg-[#FAF6EC] p-4 border border-gray-100 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#E3AE3D]/15 flex items-center justify-center text-[#E3AE3D] shrink-0">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-400 font-bold uppercase block">Full Name</span>
                          <span className="text-sm font-bold text-[#002F24]">{userProfile.name}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 bg-[#FAF6EC] p-4 border border-gray-100 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#E3AE3D]/15 flex items-center justify-center text-[#E3AE3D] shrink-0">
                          <Mail className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-400 font-bold uppercase block">Email Address</span>
                          <span className="text-sm font-bold text-[#002F24]">{userProfile.email}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 bg-[#FAF6EC] p-4 border border-gray-100 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#E3AE3D]/15 flex items-center justify-center text-[#E3AE3D] shrink-0">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-400 font-bold uppercase block">Phone Number</span>
                          <span className="text-sm font-bold text-[#002F24]">{userProfile.phone}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 bg-[#FAF6EC] p-4 border border-gray-100 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#E3AE3D]/15 flex items-center justify-center text-[#E3AE3D] shrink-0">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-400 font-bold uppercase block">Loyalty Points</span>
                          <span className="text-sm font-bold text-[#002F24]">{userProfile.coins} HealthCoins</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex items-center gap-3">
                      <button 
                        onClick={() => {
                          setTempName(userProfile.name || '')
                          setTempEmail(userProfile.email || '')
                          setTempPhone(userProfile.phone || '')
                          setProfileErrors({})
                          setProfileSubmitError('')
                          setEditMode(true)
                        }}
                        className="px-6 py-2.5 bg-[#002F24] hover:bg-[#014D3A] text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer border-none"
                      >
                        Edit Profile
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleProfileSave} noValidate className="space-y-4 max-w-md text-left">
                    {profileSubmitError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
                        {profileSubmitError}
                      </div>
                    )}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Full Name</label>
                      <input 
                        type="text" 
                        maxLength={100}
                        value={tempName}
                        onChange={(e) => {
                          setTempName(e.target.value.replace(/[<>]/g, ''))
                          if (profileErrors.name) setProfileErrors(prev => ({ ...prev, name: '' }))
                        }}
                        className={`w-full bg-[#FAF6EC] border outline-none rounded-xl py-2 px-3 text-sm font-bold text-[#002F24] ${profileErrors.name ? 'border-rose-400' : 'border-gray-200 focus:border-[#E3AE3D]'}`}
                      />
                      {profileErrors.name && <p className="text-[11px] text-rose-600 font-semibold mt-1">{profileErrors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Email Address</label>
                      <input 
                        type="email" 
                        maxLength={120}
                        value={tempEmail}
                        onChange={(e) => {
                          setTempEmail(e.target.value.replace(/\s+/g, ''))
                          if (profileErrors.email) setProfileErrors(prev => ({ ...prev, email: '' }))
                        }}
                        className={`w-full bg-[#FAF6EC] border outline-none rounded-xl py-2 px-3 text-sm font-bold text-[#002F24] ${profileErrors.email ? 'border-rose-400' : 'border-gray-200 focus:border-[#E3AE3D]'}`}
                      />
                      {profileErrors.email && <p className="text-[11px] text-rose-600 font-semibold mt-1">{profileErrors.email}</p>}
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Phone Number</label>
                      <input 
                        type="tel" 
                        maxLength={16}
                        value={tempPhone}
                        onChange={(e) => {
                          setTempPhone(e.target.value.replace(/(?!^\+)[^\d]/g, ''))
                          if (profileErrors.phone) setProfileErrors(prev => ({ ...prev, phone: '' }))
                        }}
                        className={`w-full bg-[#FAF6EC] border outline-none rounded-xl py-2 px-3 text-sm font-bold text-[#002F24] ${profileErrors.phone ? 'border-rose-400' : 'border-gray-200 focus:border-[#E3AE3D]'}`}
                      />
                      {profileErrors.phone && <p className="text-[11px] text-rose-600 font-semibold mt-1">{profileErrors.phone}</p>}
                    </div>
                    <div className="flex gap-3 pt-4 border-t border-gray-100">
                      <button 
                        type="submit"
                        disabled={savingProfile}
                        className="px-6 py-2.5 bg-[#002F24] hover:bg-[#014D3A] text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer border-none disabled:opacity-60"
                      >
                        {savingProfile ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button 
                        type="button"
                        onClick={() => {
                          setProfileErrors({})
                          setProfileSubmitError('')
                          setEditMode(false)
                        }}
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-all cursor-pointer border-none"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Tab: Order History */}
            {activeTab === 'orders' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 mb-6">
                  <h3 className="text-lg font-serif font-bold text-[#002F24]">Recent Orders</h3>
                  {userOrders.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'ALL', label: 'All' },
                        { id: 'ACTIVE', label: 'Active' },
                        { id: 'Delivered', label: 'Delivered' },
                        { id: 'RETURNS', label: 'Returns' },
                        { id: 'Cancelled', label: 'Cancelled' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setOrderStatusFilter(tab.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            orderStatusFilter === tab.id
                              ? 'bg-[#002F24] text-white border-[#002F24]'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-[#FAF6EC]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {ordersLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 text-[#E3AE3D] animate-spin" /></div>
                ) : userOrders.length === 0 ? (
                  <div className="text-center py-10 bg-gray-50 rounded-2xl border border-gray-100">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-bold text-sm">No orders found.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userOrders
                      .filter((order) => {
                        if (orderStatusFilter === 'ALL') return true
                        if (orderStatusFilter === 'ACTIVE') return ['New', 'Pending', 'Accepted', 'Preparing', 'Packed', 'Ready for Pickup', 'Picked Up', 'Shipped', 'Out for Delivery', 'In Transit'].includes(order.status)
                        if (orderStatusFilter === 'RETURNS') return ['Return Requested', 'Returned'].includes(order.status)
                        return order.status === order.status && order.status === orderStatusFilter
                      })
                      .map((order) => {
                      let statusColor = 'text-amber-700 bg-amber-50 border-amber-200';
                      let StatusIcon = CheckCircle;
                      if (order.status === 'Delivered') {
                        statusColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
                      } else if (order.status === 'Returned') {
                        statusColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
                        StatusIcon = RotateCcw;
                      } else if (order.status === 'Return Requested') {
                        statusColor = 'text-amber-700 bg-amber-50 border-amber-200';
                        StatusIcon = RotateCcw;
                      } else if (order.status === 'Cancelled') {
                        statusColor = 'text-rose-700 bg-rose-50 border-rose-200';
                        StatusIcon = XCircle;
                      }

                      return (
                        <div key={order._id} className="border border-gray-200 rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col text-left">
                          
                          {/* Header section */}
                          <div className="flex flex-wrap items-center justify-between gap-3 p-3 px-4 border-b border-gray-100">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-[#002F24] rounded-full flex items-center justify-center text-white shrink-0">
                                <Store className="w-5 h-5" />
                              </div>
                              <div>
                                <span className="text-lg font-serif font-extrabold text-[#002F24]">{order.vendor?.business?.storeName || 'Vendor Store'}</span>
                                <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-1 font-medium">
                                  <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{new Date(order.createdAt).toLocaleString()}</div>
                                  <span className="text-gray-300">|</span>
                                  <div className="flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" />{order.orderId}</div>
                                </div>
                              </div>
                            </div>
                            <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border shadow-sm ${statusColor}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              {order.status}
                            </span>
                          </div>
                          
                          {/* Body items section */}
                          <div className="p-3 px-4 space-y-2">
                            {order.items?.map((i, idx) => (
                              <div key={idx} className="flex gap-4 items-center">
                                <div className="w-16 h-16 bg-[#FAF6EC] rounded-2xl border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                                  {i.image ? (
                                    <img src={i.image} alt={i.productName} className="w-full h-full object-contain mix-blend-multiply" />
                                  ) : (
                                    <Package className="w-6 h-6 text-[#E3AE3D]/50" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-base font-bold text-[#002F24] leading-tight mb-2">{i.productName}</h4>
                                  <div className="flex items-center gap-2">
                                    <span className="bg-[#EBF3EF] text-[#002F24] font-black text-xs px-2 py-1 rounded">{i.qty}x</span>
                                    <span className="text-gray-500 text-xs font-semibold">{i.variant || 'Standard Pack'}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Mini Timeline (hidden for Cancelled/Returned orders) */}
                          {!['Cancelled', 'Returned'].includes(order.status) && (
                            <div className="px-4 pb-3">
                            <div className="relative py-2">
                              {/* Background Line */}
                              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2 z-0 rounded-full"></div>
                              
                              {/* Active Line */}
                              <div 
                                className="absolute top-1/2 left-0 h-0.5 bg-[#002F24] -translate-y-1/2 z-0 rounded-full transition-all duration-500"
                                style={{ 
                                  width: order.status === 'New' ? '0%' : 
                                         order.status === 'Accepted' ? '15%' : 
                                         ['Preparing', 'Packed', 'Ready for Pickup'].includes(order.status) ? '45%' : 
                                         ['Shipped', 'Out for Delivery', 'In Transit', 'Picked Up'].includes(order.status) ? '75%' : 
                                         order.status === 'Delivered' ? '100%' : '0%'
                                }}
                              ></div>

                              <div className="flex justify-between relative z-10">
                                {[
                                  { label: 'Accepted', match: ['Accepted', 'Preparing', 'Packed', 'Ready for Pickup', 'Picked Up', 'Shipped', 'Out for Delivery', 'In Transit', 'Delivered'] },
                                  { label: 'Packed', match: ['Preparing', 'Packed', 'Ready for Pickup', 'Picked Up', 'Shipped', 'Out for Delivery', 'In Transit', 'Delivered'] },
                                  { label: 'Shipped', match: ['Shipped', 'Out for Delivery', 'In Transit', 'Picked Up', 'Delivered'] },
                                  { label: 'Delivered', match: ['Delivered'] }
                                ].map((step, idx) => {
                                  const isCompleted = step.match.includes(order.status);
                                  
                                  return (
                                    <div key={step.label} className="flex flex-col items-center gap-2 bg-white px-3">
                                      <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors shadow-sm ${
                                        isCompleted ? 'bg-[#002F24] text-white border-2 border-white' : 'bg-gray-200 text-transparent border-2 border-white'
                                      }`}>
                                        {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                                      </div>
                                      <span className={`text-[11px] font-bold ${isCompleted ? 'text-[#002F24]' : 'text-gray-400'}`}>{step.label}</span>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                          )}
                          
                          {/* Footer Section */}
                          <div className="bg-gray-50/70 border-t border-gray-100 p-3 px-4 flex flex-wrap items-center justify-between gap-4 mt-auto">
                            <div>
                              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Total Price</span>
                              <span className="text-xl font-black text-[#002F24]">₹{order.totalAmount}</span>
                            </div>
                            
                            <div className="hidden md:flex items-center gap-8">
                              <div className="flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-gray-400" />
                                <span className="text-[10px] font-bold text-gray-500 uppercase leading-tight">Secure<br/>Payment</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Truck className="w-5 h-5 text-gray-400" />
                                <div>
                                  <span className="text-[10px] font-bold text-gray-500 uppercase block mb-0.5">Estimated Delivery</span>
                                  <span className="text-xs font-bold text-[#002F24]">Within 24 Hours</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {['New', 'Pending', 'Accepted', 'Preparing', 'Packed'].includes(order.status) && (
                                <button
                                  onClick={() => handleOpenCancel(order)}
                                  className="h-9 px-3.5 bg-white border border-rose-200 text-rose-600 text-[11px] font-bold rounded-xl hover:bg-rose-50 hover:border-rose-300 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Cancel Order
                                </button>
                              )}
                              {order.status === 'Delivered' && (
                                <button
                                  onClick={() => handleOpenReview(order)}
                                  className="h-9 px-3.5 bg-white border border-[#E3AE3D] text-[#B8862D] text-[11px] font-bold rounded-xl hover:bg-[#FAF6EC] transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                >
                                  Add Review
                                </button>
                              )}
                              {(() => {
                                if (order.status === 'Return Requested') {
                                  return (
                                    <span className="h-9 px-3.5 bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold rounded-xl inline-flex items-center gap-1.5">
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      Return Requested
                                    </span>
                                  )
                                }
                                if (order.status === 'Returned') {
                                  return (
                                    <span className="h-9 px-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold rounded-xl inline-flex items-center gap-1.5">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Returned • Refunded ₹{order.returnRequest?.refundAmount || order.totalAmount}
                                    </span>
                                  )
                                }
                                if (order.status === 'Delivered') {
                                  if (order.returnRequest?.status === 'REJECTED') {
                                    return (
                                      <span
                                        title={order.returnRequest?.adminNote || 'Return rejected'}
                                        className="h-9 px-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold rounded-xl inline-flex items-center gap-1.5"
                                      >
                                        <XCircle className="w-3.5 h-3.5" />
                                        Return Rejected
                                      </span>
                                    )
                                  }
                                  const deliveredTs = order.deliveredAt || order.updatedAt || order.createdAt
                                  const daysSince = (Date.now() - new Date(deliveredTs).getTime()) / (1000 * 60 * 60 * 24)
                                  if (daysSince <= 7) {
                                    const daysLeft = Math.max(1, Math.ceil(7 - daysSince))
                                    return (
                                      <button
                                        onClick={() => handleOpenReturn(order)}
                                        className="h-9 px-3.5 bg-white border border-rose-200 text-rose-600 text-[11px] font-bold rounded-xl hover:bg-rose-50 hover:border-rose-300 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                      >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Return ({daysLeft}d left)
                                      </button>
                                    )
                                  }
                                }
                                return null
                              })()}
                              <button
                                onClick={async () => {
                                  setTrackOrderId(order.orderId);
                                  setActiveTab('track_order', order.orderId);
                                  setTrackingLoading(true);
                                  setTrackOrderResult(null);
                                  try {
                                    const res = await orderService.trackOrder(order.orderId);
                                    if (res.success) setTrackOrderResult(res.order);
                                  } catch (err) {
                                    setTrackOrderResult({ error: err.message || 'Order not found' });
                                  } finally {
                                    setTrackingLoading(false);
                                  }
                                }}
                                className="h-9 px-4 bg-[#002F24] text-white text-[11px] font-bold rounded-xl hover:bg-[#014D3A] transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                Track Order
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Track Order */}
            {activeTab === 'track_order' && (
              <div>
                <h3 className="text-lg font-serif font-bold text-[#002F24] border-b border-gray-100 pb-3 mb-6">Track Your Order</h3>
                
                <form onSubmit={handleTrackOrder} className="flex gap-3 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Enter Order ID (e.g. #HO-1234)" 
                      className="w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#E3AE3D] transition-colors"
                      value={trackOrderId}
                      onChange={(e) => setTrackOrderId(e.target.value)}
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={trackingLoading}
                    className="px-6 py-3 bg-[#002F24] text-white font-bold text-sm rounded-xl hover:bg-[#014D3A] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {trackingLoading ? 'Searching...' : 'Track'}
                  </button>
                </form>

                {trackOrderResult && trackOrderResult.error && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium text-center">
                    {trackOrderResult.error}
                  </div>
                )}

                {trackOrderResult && !trackOrderResult.error && (
                  <div className="bg-[#FAF6EC] border border-[#E3AE3D]/20 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-6 border-b border-[#E3AE3D]/20 pb-4">
                      <div>
                        <h4 className="font-bold text-[#002F24] text-lg">{trackOrderResult.orderId}</h4>
                        <p className="text-xs text-gray-500 mt-1">Placed on {new Date(trackOrderResult.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-3 py-1 bg-[#E3AE3D]/20 text-[#002F24] text-[10px] font-bold uppercase tracking-wider rounded-full">
                          {trackOrderResult.status || 'Pending'}
                        </span>
                      </div>
                    </div>

                    <div className="relative py-4">
                      {/* Tracking Line */}
                      <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0 rounded-full"></div>
                      
                      {/* Active Tracking Line */}
                      <div 
                        className="absolute top-1/2 left-0 h-1 bg-[#002F24] -translate-y-1/2 z-0 rounded-full transition-all duration-500"
                        style={{ 
                          width: trackOrderResult.status === 'New' ? '0%' : 
                                 trackOrderResult.status === 'Accepted' ? '33%' : 
                                 trackOrderResult.status === 'Out for Delivery' ? '66%' : 
                                 trackOrderResult.status === 'Delivered' ? '100%' : '0%'
                        }}
                      ></div>

                      <div className="flex justify-between relative z-10">
                        {['New', 'Accepted', 'Out for Delivery', 'Delivered'].map((step, idx) => {
                          const statusOrder = { 'New': 0, 'Accepted': 1, 'Out for Delivery': 2, 'Delivered': 3 };
                          const currentOrder = statusOrder[trackOrderResult.status] || 0;
                          const isCompleted = currentOrder >= idx;
                          
                          return (
                            <div key={step} className="flex flex-col items-center gap-2 bg-[#FAF6EC] px-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                isCompleted ? 'bg-[#002F24] text-white border-2 border-white shadow-sm' : 'bg-gray-200 text-gray-400'
                              }`}>
                                <CheckCircle2 className="w-4 h-4" />
                              </div>
                              <span className={`text-[10px] font-bold ${isCompleted ? 'text-[#002F24]' : 'text-gray-400'}`}>{step}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-gray-200/50 flex flex-col gap-2">
                      <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Order Details</h5>
                      {trackOrderResult.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <span className="text-[#002F24] font-medium">{item.qty}x {item.productName}</span>
                          <span className="font-bold text-gray-600">₹{item.price}</span>
                        </div>
                      ))}
                      <div className="flex justify-between items-center text-sm font-bold border-t border-gray-200/50 pt-2 mt-2">
                        <span>Total Amount</span>
                        <span className="text-[#002F24] text-lg">₹{trackOrderResult.totalAmount}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Saved Addresses */}
            {activeTab === 'addresses' && (
              <div>
                <h3 className="text-lg font-serif font-bold text-[#002F24] border-b border-gray-100 pb-3 mb-6">Saved Delivery Addresses</h3>
                <div className="space-y-4">
                  {addresses.length === 0 ? (
                    <div className="p-6 border border-dashed border-gray-200 rounded-2xl text-center text-xs text-gray-500">
                      No saved delivery addresses yet. Add one below to speed up checkout!
                    </div>
                  ) : addresses.map((address) => (
                    <div key={address.id} className="flex gap-4 p-4 border border-gray-150 rounded-2xl bg-white hover:border-[#E3AE3D]/35 transition-all items-start">
                      <div className="w-9 h-9 rounded-lg bg-[#FAF7F0] flex items-center justify-center text-[#E3AE3D] shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-serif font-bold text-[#002F24]">{address.label || 'Home'} Address</span>
                          {address.isPrimary && (
                            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                              Primary
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{address.addressText || address.details}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await userService.deleteUserAddress(address.id)
                            if (res?.success && Array.isArray(res.savedAddresses)) {
                              setAddresses(res.savedAddresses)
                              toast.success('Address removed')
                            }
                          } catch (err) {
                            toast.error(err?.message || 'Failed to delete address')
                          }
                        }}
                        className="text-xs font-bold text-rose-500 hover:text-rose-700 cursor-pointer bg-transparent border-none shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => setShowAddressPicker(true)}
                    className="w-full py-3 bg-[#FAF6EC] hover:bg-[#efe7d3] text-[#002F24] border border-dashed border-[#E3AE3D]/50 rounded-2xl text-xs font-bold transition-all cursor-pointer border-none"
                  >
                    + Add New Delivery Address
                  </button>
                </div>

                {showAddressPicker && (
                  <AddressMapPicker 
                    defaultName={userProfile.name || ''}
                    defaultPhone={userProfile.phone || ''}
                    onClose={() => setShowAddressPicker(false)}
                    onSave={async (newAddress) => {
                      try {
                        const res = await userService.saveUserAddress({
                          id: newAddress.id,
                          label: newAddress.label || 'Home',
                          name: newAddress.name || userProfile.name || '',
                          phone: newAddress.phone || userProfile.phone || '',
                          alternatePhone: newAddress.alternatePhone || '',
                          houseNo: newAddress.houseNo || '',
                          roadArea: newAddress.roadArea || '',
                          landmark: newAddress.landmark || '',
                          city: newAddress.city || '',
                          state: newAddress.state || '',
                          pincode: newAddress.pincode || '',
                          addressText: newAddress.addressText || newAddress.details,
                          line1: newAddress.line1 || '',
                          line2: newAddress.line2 || '',
                          lat: newAddress.lat,
                          lng: newAddress.lng,
                          isPrimary: Boolean(newAddress.isPrimary) || addresses.length === 0
                        })
                        if (res?.success && Array.isArray(res.savedAddresses)) {
                          setAddresses(res.savedAddresses)
                          toast.success('Address saved successfully!')
                        }
                      } catch (err) {
                        toast.error(err?.message || 'Failed to save address')
                      } finally {
                        setShowAddressPicker(false)
                      }
                    }}
                  />
                )}
              </div>
            )}

            {/* Tab: Payment methods / Wallet */}
            {activeTab === 'wallet' && (
              <div>
                <h3 className="text-lg font-serif font-bold text-[#002F24] border-b border-gray-100 pb-3 mb-6">Wallet &amp; HealthCoins</h3>
                <div className="space-y-6">
                  {/* Balance Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-[#002F24] border-2 border-[#E3AE3D] p-6 rounded-2xl text-white shadow-md relative overflow-hidden text-left">
                      <span className="text-[10px] text-gray-300 font-bold uppercase tracking-wider block">HealthOil Wallet Balance</span>
                      <span className="text-3xl font-serif font-extrabold block mt-2 text-[#E3AE3D]">₹{Number(userProfile.walletBalance || 0).toFixed(2)}</span>
                      <span className="text-[11px] text-gray-300 mt-2 block">Usable automatically at checkout</span>
                    </div>

                    <div className="bg-[#FAF6EC] border-2 border-[#E3AE3D]/40 p-6 rounded-2xl text-[#002F24] shadow-sm text-left">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">HealthCoins Balance</span>
                      <span className="text-3xl font-serif font-extrabold block mt-2 text-[#002F24]">{userProfile.coins || 0} Coins</span>
                      <span className="text-[11px] text-gray-600 mt-2 block">1 Coin = ₹1 off · Earn 5% on every order</span>
                    </div>
                  </div>

                  {/* Transaction History */}
                  <div className="text-left">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase mb-3">Recent Wallet &amp; Coins Activity</span>
                    {userProfile.walletTransactions && userProfile.walletTransactions.length > 0 ? (
                      <div className="space-y-2.5">
                        {[...userProfile.walletTransactions].reverse().map((tx, i) => (
                          <div key={i} className="flex items-center justify-between p-4 border border-gray-150 rounded-2xl bg-white">
                            <div>
                              <span className="text-xs font-bold text-[#002F24] block">{tx.description || tx.type}</span>
                              <span className="text-[10px] text-gray-400">
                                {tx.createdAt ? new Date(tx.createdAt).toLocaleString('en-IN') : ''}
                              </span>
                            </div>
                            <div className="text-right">
                              {tx.amount > 0 && (
                                <span className={`text-xs font-bold block ${tx.type === 'CREDIT' ? 'text-emerald-700' : 'text-rose-600'}`}>
                                  {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount}
                                </span>
                              )}
                              {tx.coinsDelta !== 0 && (
                                <span className={`text-[11px] font-bold block ${tx.coinsDelta > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                  {tx.coinsDelta > 0 ? `+${tx.coinsDelta}` : tx.coinsDelta} Coins
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 border border-dashed border-gray-200 rounded-2xl text-center text-xs text-gray-500">
                        No wallet or HealthCoins transactions yet. Complete an order to earn 5% in HealthCoins!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
              </>
            )}

          </div>

        </div>

      </div>

      {/* Review Modal */}
      {showReviewModal && createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-[#E3AE3D]/25 text-left">
            {/* Modal Header */}
            <div className="bg-[#FAF7F0] px-6 py-4 border-b border-[#143320]/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#C98A16] flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 fill-[#E3AE3D] text-[#E3AE3D]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-serif font-bold text-[#002F24] leading-tight">Write a Review</h3>
                  <p className="text-[11px] text-[#5C7365] truncate">
                    For {reviewOrder?.items?.[0]?.productName || 'your order'} from {reviewOrder?.vendor?.business?.storeName || 'Vendor'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-black/5 bg-transparent border-none cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold text-[#5C7365] uppercase tracking-wider">Your Rating</label>
                  <span className="text-xs font-bold text-[#002F24] bg-[#FAF7F0] border border-[#E3AE3D]/30 px-2.5 py-0.5 rounded-full">
                    {reviewRating} / 5 • {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][reviewRating - 1] || 'Excellent'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl cursor-pointer transition-transform active:scale-95 border ${
                        star <= reviewRating
                          ? 'bg-[#FFF9EB] border-[#E3AE3D]/50 text-[#E3AE3D]'
                          : 'bg-gray-50 border-gray-200 text-gray-300 hover:text-gray-400'
                      }`}
                      aria-label={`Rate ${star} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold text-[#5C7365] uppercase tracking-wider">Comment</label>
                  <span className="text-[10px] text-gray-400">{reviewComment.length}/500</span>
                </div>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  maxLength={500}
                  className="w-full bg-[#FAF6EC] border border-[#143320]/15 focus:border-[#002F24] focus:ring-2 focus:ring-[#002F24]/10 outline-none rounded-xl py-2.5 px-3.5 text-sm text-[#002F24] min-h-[110px] resize-none transition-all"
                  placeholder="Share your experience with this product..."
                  required
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-200 transition-colors cursor-pointer border-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 py-3 bg-[#002F24] text-white font-bold text-sm rounded-xl hover:bg-[#014D3A] transition-colors cursor-pointer disabled:opacity-50 border-none"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* 7-Day Return Request Modal */}
      {showReturnModal && createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-[#E3AE3D]/25 text-left">
            {/* Modal Header */}
            <div className="bg-[#FAF7F0] px-6 py-4 border-b border-[#143320]/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-[#002F24] leading-tight">Request 7-Day Return</h3>
                  <p className="text-[11px] text-[#5C7365]">Refund is credited to your HealthOil Wallet after approval.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReturnModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-black/5 bg-transparent border-none cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="p-6 space-y-5">
              {/* Order Summary Strip */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#FAF6EC] border border-[#E3AE3D]/20">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                  {returnOrder?.items?.[0]?.image ? (
                    <img src={returnOrder.items[0].image} alt={returnOrder.items[0].productName} className="w-full h-full object-contain" />
                  ) : (
                    <Package className="w-5 h-5 text-[#E3AE3D]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#002F24] truncate">
                    {returnOrder?.items?.[0]?.productName || 'Order Items'}
                  </p>
                  <p className="text-[11px] text-[#5C7365] mt-0.5">
                    {returnOrder?.orderId} • {returnOrder?.vendor?.business?.storeName || 'HealthOil Store'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">Wallet Refund</span>
                  <span className="text-sm font-black text-[#002F24]">₹{returnOrder?.totalAmount || 0}</span>
                </div>
              </div>

              {returnError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
                  {returnError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Select Reason for Return
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Damaged / Leaking Bottle',
                    'Wrong Item Delivered',
                    'Quality / Taste Issue',
                    'Expired / Near Expiry',
                    'Missing Item in Package'
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReturnReason(r)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        returnReason === r
                          ? 'bg-[#002F24] text-white border-[#002F24] shadow-xs'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-[#002F24]/40'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Additional Details (Optional)
                </label>
                <textarea
                  value={returnDetails}
                  onChange={(e) => setReturnDetails(e.target.value.replace(/[<>]/g, ''))}
                  maxLength={500}
                  className="w-full bg-[#FAF6EC]/60 border border-gray-200 focus:border-[#002F24] outline-none rounded-2xl py-2.5 px-3.5 text-xs text-[#002F24] min-h-[84px] resize-none"
                  placeholder="Share details about the packaging or product condition..."
                />
              </div>

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowReturnModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200 cursor-pointer border-none"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="flex-1 py-3 bg-[#002F24] text-white font-bold text-xs rounded-xl hover:bg-[#014D3A] transition-colors cursor-pointer border-none disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shadow-md"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {submittingReturn ? 'Submitting...' : 'Submit Return Request'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Cancel Order Confirmation Modal */}
      {showCancelModal && createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-rose-200/70 text-left">
            {/* Modal Header */}
            <div className="bg-rose-50/70 px-6 py-4 border-b border-rose-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-[#002F24] leading-tight">Cancel Order</h3>
                  <p className="text-[11px] text-rose-700">Available before shipping • Instant refund to Wallet</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-black/5 bg-transparent border-none cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancelOrder} className="p-6 space-y-5">
              {/* Order Summary Strip */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#FAF6EC] border border-[#E3AE3D]/20">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                  {cancelOrderTarget?.items?.[0]?.image ? (
                    <img src={cancelOrderTarget.items[0].image} alt={cancelOrderTarget.items[0].productName} className="w-full h-full object-contain" />
                  ) : (
                    <Package className="w-5 h-5 text-[#E3AE3D]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#002F24] truncate">
                    {cancelOrderTarget?.items?.[0]?.productName || 'Order Items'}
                  </p>
                  <p className="text-[11px] text-[#5C7365] mt-0.5">
                    {cancelOrderTarget?.orderId} • Status: {cancelOrderTarget?.status}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                    {cancelOrderTarget?.paymentStatus === 'Success' ? 'Instant Refund' : 'Order Total'}
                  </span>
                  <span className="text-sm font-black text-[#002F24]">₹{cancelOrderTarget?.totalAmount || 0}</span>
                </div>
              </div>

              {cancelError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
                  {cancelError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Why are you cancelling this order?
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Ordered by mistake',
                    'Need to change delivery address',
                    'Delivery taking too long',
                    'Found a better price',
                    'Other'
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setCancelReason(r)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        cancelReason === r
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-rose-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200 cursor-pointer border-none"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancellingOrder}
                  className="flex-1 py-3 bg-rose-600 text-white font-bold text-xs rounded-xl hover:bg-rose-700 transition-colors cursor-pointer border-none disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shadow-md"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  {cancellingOrder ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

    </div>
  )
}
