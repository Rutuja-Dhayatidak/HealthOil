import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X, Check, Droplet, Info, ShieldCheck, ChevronRight, ChevronLeft,
  ShoppingCart, Plus, Minus, Heart, Star, MapPin, Store, Phone,
  CheckCircle, Truck, Search, User, Menu, Package, Clock, Shield
} from 'lucide-react'
import { reviewService } from '../ApiServices/reviewService'
import { checkPincodeApi } from '../ApiServices/publicShopService'
import oilsPodium from '../assets/oils_podium.png'

export default function ProductDetailsDrawer({ product, shop, isOpen, onClose, onAddToCart, onBuyNow }) {
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [currentImageIdx, setCurrentImageIdx] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [reviewsList, setReviewsList] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [newRating, setNewRating] = useState(5)
  const [pincode, setPincode] = useState('')
  const [pincodeStatus, setPincodeStatus] = useState(null)
  const [checkingPincode, setCheckingPincode] = useState(false)

  // Initialize variant when product changes
  useEffect(() => {
    if (product) {
      if (product.variants && product.variants.length > 0) {
        setSelectedVariant(product.variants[0])
      } else {
        setSelectedVariant({
          size: product.size || 'Standard Size',
          price: product.price || 0,
          mrp: product.mrp || 0,
          inStock: product.inStock !== false
        })
      }
      setQty(1)
      setCurrentImageIdx(0)
      setPincode('')
      setPincodeStatus(null)
    }
  }, [product])

  const resolvedVendorId = product?.vendorId || product?.vendor || shop?.id || shop?._id

  useEffect(() => {
    if (!isOpen || !resolvedVendorId) return
    let active = true
    setReviewsLoading(true)
    reviewService.getShopReviews(resolvedVendorId)
      .then((res) => {
        if (!active) return
        if (res?.success && Array.isArray(res.reviews)) {
          setReviewsList(res.reviews)
        } else {
          setReviewsList([])
        }
      })
      .catch(() => {
        if (active) setReviewsList([])
      })
      .finally(() => {
        if (active) setReviewsLoading(false)
      })
    return () => { active = false }
  }, [isOpen, resolvedVendorId])

  if (!isOpen || !product) return null

  // Combine and deduplicate main image and gallery
  const rawImages = []
  if (product.image) rawImages.push(product.image)
  if (product.gallery && product.gallery.length > 0) {
    rawImages.push(...product.gallery)
  }
  const allImages = Array.from(new Set(rawImages.filter(Boolean)))

  const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='24'%3ENo Image%3C/text%3E%3C/svg%3E"

  const displayImages = allImages.length > 0 ? allImages : [
    FALLBACK_IMAGE
  ]

  const purchaseItem = () => {
    const vSize = selectedVariant?.size || product.size;
    const vPrice = selectedVariant?.price || product.price;
    return {
      brand: shop?.name,
      mrp: selectedVariant?.mrp ?? product.mrp,
      id: product.id,
      name: product.name,
      variant: vSize,
      price: vPrice,
      qty: qty,
      image: product.image,
      vendorId: product.vendorId || product.vendor || shop?.id || shop?._id
    }
  }

  const handleAdd = async () => {
    if (await onAddToCart(purchaseItem())) onClose()
  }

  const handleBuyNow = () => {
    onBuyNow(purchaseItem())
  }

  const productMatchedReviews = reviewsList.filter(
    (r) => !r.productName || !product.name || r.productName.trim().toLowerCase() === product.name.trim().toLowerCase()
  )
  const relevantReviews = productMatchedReviews.length > 0 ? productMatchedReviews : reviewsList
  const computedAvgRating =
    relevantReviews.length > 0
      ? (relevantReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / relevantReviews.length).toFixed(1)
      : null

  // Fallbacks for shop details
  const shopName = shop?.name || product.storeName || 'HealthOil Partner'
  const shopRating = computedAvgRating || (shop?.reviews > 0 ? shop?.rating : null) || 'New'
  const shopReviews = reviewsList.length || shop?.reviews || 0
  const shopDistance = shop?.distance ? `${shop.distance} km from you` : ''
  const shopPhone = shop?.phone || 'Not Provided'
  const shopHours = shop?.weekdayHours || '9:00 AM - 9:00 PM'
  const shopBanner = shop?.banner || oilsPodium
  const shopLogo = shop?.logo || ''

  // Fallbacks for product details
  const prodRating = computedAvgRating || (relevantReviews.length > 0 ? product.rating : null) || 'New'
  const prodReviews = relevantReviews.length

  const tomorrowDateLabel = new Date(Date.now() + 86400000).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short'
  })

  const maxAvailableStock = selectedVariant?.currentStock !== undefined
    ? Number(selectedVariant.currentStock)
    : (product.currentStock !== undefined ? Number(product.currentStock) : 99)

  const handlePincodeCheck = async (e) => {
    e.preventDefault()
    const clean = pincode.trim()
    if (!/^\d{6}$/.test(clean)) {
      setPincodeStatus({ ok: false, msg: 'Please enter a valid 6-digit pincode.' })
      return
    }
    setCheckingPincode(true)
    setPincodeStatus(null)
    try {
      const res = await checkPincodeApi(clean, resolvedVendorId)
      setPincodeStatus({
        ok: Boolean(res?.serviceable),
        msg: res?.message || (res?.serviceable ? `Delivery available to ${clean}.` : `Delivery not available to ${clean}.`)
      })
    } finally {
      setCheckingPincode(false)
    }
  }

  const renderStars = (ratingVal, sizeClass = 'w-4 h-4') => {
    const num = parseFloat(ratingVal) || 0
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`${sizeClass} ${i < Math.round(num) ? 'text-[#E3AE3D] fill-[#E3AE3D]' : 'text-gray-300'}`}
      />
    ))
  }

  return (
    <div className={`fixed inset-0 bg-[#FAF7F0] z-[100] transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col overflow-y-auto ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>

      {/* Floating Close Button */}
      <button onClick={onClose} className="fixed top-4 right-4 z-[110] w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-lg border border-[#143320]/15 text-[#143320] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer">
        <X className="w-5 h-5" />
      </button>

      {/* Main Content Body */}
      <div className="max-w-[1400px] mx-auto w-full p-4 md:p-6 flex flex-col gap-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#4B6354]">
          <span className="hover:text-[#1F5E3B] cursor-pointer" onClick={onClose}>Home</span>
          <span>/</span>
          <span className="hover:text-[#1F5E3B] cursor-pointer" onClick={onClose}>Nearby Shops</span>
          <span>/</span>
          <span className="hover:text-[#1F5E3B] cursor-pointer" onClick={onClose}>{shopName}</span>
          <span>/</span>
          <span className="text-[#143320] font-bold">{product.name}</span>
        </div>

        {/* Top Product Section */}
        <div className="flex flex-col lg:flex-row gap-8 bg-white p-6 rounded-3xl border border-[#143320]/10 shadow-sm">

          {/* Left: Images */}
          <div className="flex gap-3 sm:gap-4 lg:w-[45%] shrink-0 h-[270px] sm:h-[350px] lg:h-[400px]">
            {/* Thumbnails */}
            {displayImages.length > 1 && (
              <div className="flex flex-col gap-2 w-14 sm:w-16 shrink-0 overflow-y-auto hide-scrollbar">
                {displayImages.map((img, idx) => (
                  <div
                    key={idx}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl border shrink-0 cursor-pointer flex items-center justify-center p-0 overflow-hidden bg-white ${currentImageIdx === idx ? 'border-[#1F5E3B] border-2' : 'border-gray-200 hover:border-[#1F5E3B]/50'}`}
                    onClick={() => setCurrentImageIdx(idx)}
                  >
                    <img
                      src={img}
                      alt="Thumbnail"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Main Image */}
            <div className="flex-1 bg-[#FAF7F0] rounded-2xl border border-[#143320]/10 relative overflow-hidden flex items-center justify-center h-full">
              <img
                src={displayImages[currentImageIdx]}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE }}
              />
            </div>
          </div>

          {/* Middle: Details */}
          <div className="flex-1 flex flex-col">
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-[#143320] mb-2">{product.name}</h1>

            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm font-bold text-[#1F5E3B]">{shopName}</span>
              <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-emerald-100">
                <ShieldCheck className="w-3 h-3" /> Verified Seller
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs mb-6 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-0.5">
                {renderStars(prodRating, 'w-4 h-4')}
                <span className="text-gray-700 font-bold ml-1.5">{prodRating}</span>
                <span className="text-gray-400 ml-1">({prodReviews} reviews)</span>
              </div>
              {shopDistance && (
                <div className="flex items-center gap-1 text-gray-500 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#1F5E3B]" /> {shopDistance}
                </div>
              )}
            </div>

            <div className="flex items-end gap-3 mb-1">
              <span className="text-3xl font-black text-gray-900">₹{selectedVariant?.price || product.price}</span>
              {((selectedVariant?.mrp || product.mrp) > (selectedVariant?.price || product.price)) && (
                <>
                  <span className="text-sm text-gray-400 line-through mb-1">₹{selectedVariant?.mrp || product.mrp}</span>
                  <span className="text-xs font-bold text-emerald-600 mb-1 px-1.5 py-0.5 bg-emerald-50">{Math.round((((selectedVariant?.mrp || product.mrp) - (selectedVariant?.price || product.price)) / (selectedVariant?.mrp || product.mrp)) * 100)}% OFF</span>
                </>
              )}
            </div>
            <p className="text-[10px] text-gray-500 font-medium mb-6">(Inclusive of all taxes)</p>

            <div className="mb-6">
              <h3 className="text-xs font-bold text-gray-700 mb-2">Select Size</h3>
              <div className="flex flex-wrap gap-2 text-xs font-medium">
                {product.variants && product.variants.length > 0 ? (
                  product.variants.map((variant, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedVariant(variant)}
                      className={`flex flex-col items-center justify-center min-w-[80px] px-3 py-2 border ${selectedVariant?.size === variant.size ? 'border-[#1F5E3B] bg-emerald-50/50 text-[#1F5E3B]' : 'border-gray-200 text-gray-600 hover:border-[#1F5E3B]'}`}
                    >
                      <span>{variant.size}</span>
                    </button>
                  ))
                ) : (
                  <button className="flex flex-col items-center justify-center px-4 py-2 border border-[#1F5E3B] bg-emerald-50/50 text-[#1F5E3B]">
                    <span>{selectedVariant?.size || product.size || 'Standard Size'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-6 mb-8">
              <div>
                <h3 className="text-[10px] font-bold text-gray-500 uppercase mb-1">Quantity</h3>
                <div className="flex items-center justify-between border border-[#143320]/20 rounded-xl px-3 h-10 w-28 bg-white">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="text-gray-500 hover:text-[#1F5E3B] cursor-pointer">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold text-gray-900">{qty}</span>
                  <button type="button" onClick={() => setQty(Math.min(Math.max(1, maxAvailableStock), qty + 1))} className="text-gray-500 hover:text-[#1F5E3B] cursor-pointer">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                {selectedVariant?.inStock || product.inStock ? (
                  <>
                    <span className="text-sm font-bold text-emerald-600 block mt-3">
                      In Stock ({selectedVariant?.currentStock !== undefined ? selectedVariant.currentStock : (product.currentStock || 0)} items)
                    </span>
                    <span className="text-[10px] text-gray-500 font-medium">(Available to dispatch)</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-bold text-red-500 block mt-3">Out of Stock</span>
                    <span className="text-[10px] text-gray-500 font-medium">(Currently unavailable)</span>
                  </>
                )}
              </div>
            </div>



            {/* Features tags */}
            {product.tags && product.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2 mb-6 text-[10px] font-bold text-[#1F5E3B]">
                {product.tags.map((tag, idx) => (
                  <span key={idx} className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5">
                    <CheckCircle className="w-3.5 h-3.5" /> {tag}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 mb-6 text-[10px] font-bold text-[#1F5E3B]">
                <span className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5"><Droplet className="w-3.5 h-3.5" /> 100% Pure</span>
                <span className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Quality Assured</span>
              </div>
            )}

            <div className="flex flex-row flex-nowrap gap-2 sm:gap-3 mt-auto">
              <button disabled={selectedVariant?.inStock === false} onClick={handleAdd} className="flex-1 h-11 sm:h-12 rounded-xl border-2 border-[#143320] text-[#143320] font-bold flex items-center justify-center gap-1.5 hover:bg-[#E5ECD8]/50 transition-colors whitespace-nowrap px-2 text-[11px] sm:text-sm cursor-pointer disabled:opacity-50">
                <ShoppingCart className="w-4 h-4 shrink-0" /> Add to Cart
              </button>
              <button disabled={selectedVariant?.inStock === false} onClick={handleBuyNow} className="flex-1 h-11 sm:h-12 rounded-xl bg-[#143320] text-white font-bold flex items-center justify-center gap-1.5 hover:bg-[#1E472D] shadow-md transition-colors whitespace-nowrap px-2 text-[11px] sm:text-sm cursor-pointer disabled:opacity-50">
                Buy Now
              </button>
            </div>
          </div>

          {/* Right Column (Sold By + Delivery) */}
          <div className="lg:w-[290px] shrink-0 flex flex-col gap-4">
            {/* Sold By Widget */}
            <div className="rounded-2xl border border-[#143320]/10 bg-white p-3 relative h-max shadow-2xs">
            <div className="absolute top-3 right-3 bg-emerald-100 text-emerald-700 w-6 h-6 flex items-center justify-center shadow-sm z-10 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <p className="text-[10px] font-bold text-[#4B6354] uppercase tracking-widest mb-2">Sold by</p>

            <div className="relative h-[110px] rounded-xl overflow-hidden bg-[#143320] mb-9 border border-[#143320]/10">
              <img
                src={shopBanner}
                alt="Shop Banner"
                className="w-full h-full object-cover opacity-85"
                onError={(e) => { e.currentTarget.src = oilsPodium }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143320]/60 to-transparent" />
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-14 h-14 rounded-xl bg-white border border-[#143320]/15 shadow-sm flex items-center justify-center p-1 z-10">
                {shopLogo ? (
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="w-full h-full object-contain rounded-lg"
                    onError={(e) => { e.target.style.display = 'none' }}
                  />
                ) : (
                  <div className="w-full h-full rounded-lg bg-[#E5ECD8] flex items-center justify-center text-[#143320] font-bold text-lg text-center uppercase">
                    {shopName.substring(0, 1)}
                  </div>
                )}
              </div>
            </div>

            <div className="text-center mt-2 mb-4">
              <h3 className="font-bold text-[#143320] text-base">{shopName}</h3>
              <div className="flex items-center justify-center gap-0.5 text-[11px] mt-1">
                {renderStars(shopRating, 'w-3.5 h-3.5')}
                <span className="font-bold text-gray-700 ml-1">{shopRating}</span>
                <span className="text-gray-400 ml-1">({shopReviews} reviews)</span>
              </div>
            </div>

            <div className="border-t border-b border-gray-100 py-3 mb-4 space-y-2">
              <div className="flex items-center justify-center gap-2 text-xs text-gray-700">
                <Phone className="w-3.5 h-3.5 text-[#1F5E3B]" /> <span className="font-bold">{shopPhone}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-[10px] text-gray-500">
                <Clock className="w-3.5 h-3.5 text-gray-400" /> {shopHours}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose()
                if (resolvedVendorId) {
                  navigate(`/shop-details?id=${encodeURIComponent(resolvedVendorId)}`)
                } else {
                  navigate('/nearby-shops')
                }
              }}
              className="w-full h-9 rounded-xl border border-[#143320] text-[#143320] text-xs font-bold hover:bg-[#143320] hover:text-white transition-colors cursor-pointer"
            >
              Visit Store
            </button>
          </div>

            {/* Delivery Check */}
            <div className="bg-[#FAF7F0] rounded-2xl border border-[#143320]/10 p-4 flex flex-col gap-3">
              <div className="flex items-start gap-2 w-full">
                <Truck className="w-5 h-5 text-[#1F5E3B] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-[#143320] leading-tight">Delivery by Tomorrow, {tomorrowDateLabel}</h4>
                  <p className="text-[10px] text-[#4B6354] mt-1 leading-snug">Check delivery time for your pincode</p>
                </div>
              </div>
              <form onSubmit={handlePincodeCheck} className="flex w-full shadow-2xs rounded-xl overflow-hidden border border-[#143320]/15 bg-white">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit pincode"
                  className="h-10 px-3 w-full text-xs focus:outline-none text-[#143320]"
                />
                <button type="submit" disabled={checkingPincode} className="bg-[#143320] text-white px-4 h-10 text-xs font-bold hover:bg-[#1E472D] shrink-0 cursor-pointer disabled:opacity-60">
                  {checkingPincode ? '...' : 'Check'}
                </button>
              </form>
              {pincodeStatus && (
                <p className={`text-[11px] font-semibold ${pincodeStatus.ok ? 'text-[#1F5E3B]' : 'text-rose-600'}`}>
                  {pincodeStatus.msg}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Highlights */}
          {product.highlights && product.highlights.length > 0 ? (
            <div className="bg-white border border-gray-100 p-5">
              <h3 className="text-xs font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Product Highlights</h3>
              <ul className="space-y-3 text-[11px] text-gray-700 font-medium">
                {product.highlights.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-[#1F5E3B] shrink-0" />
                    {item.text || item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Description */}
          {product.description && (
            <div className="bg-white border border-gray-100 p-5">
              <h3 className="text-xs font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Description</h3>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Benefits */}
          {product.benefits && product.benefits.length > 0 && (
            <div className="bg-white border border-gray-100 p-5">
              <h3 className="text-xs font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Benefits</h3>
              <ul className="space-y-3 text-[11px] text-gray-700 font-medium">
                {product.benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-[#1F5E3B] mt-1 shrink-0" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Ingredients */}
          {product.ingredients && product.ingredients.length > 0 && (
            <div className="bg-white border border-gray-100 p-5">
              <h3 className="text-xs font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Ingredients</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4 text-[#1F5E3B]" />
                  </div>
                  <div>
                    <h4 className="text-[11px] font-bold text-gray-900">Main Ingredient:</h4>
                    <p className="text-[11px] text-gray-600">{product.ingredients.join(', ')}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Specifications */}
          {(() => {
            const specs = { ...(product.specifications || {}) };
            if (product.compliance) {
              if (product.compliance.oilType) specs['Oil Type'] = product.compliance.oilType;
              if (product.compliance.extractionMethod) specs['Extraction Method'] = product.compliance.extractionMethod;
              if (product.compliance.packagingType) specs['Packaging Type'] = product.compliance.packagingType;
              if (product.compliance.refiningType) specs['Refining Type'] = product.compliance.refiningType;
              if (product.compliance.shelfLifeDays) specs['Shelf Life'] = `${product.compliance.shelfLifeDays} Days`;
              if (product.compliance.fssaiLicenseNo) specs['FSSAI License'] = product.compliance.fssaiLicenseNo;
              if (product.compliance.isOrganic) specs['Organic'] = 'Yes';
            }
            if (Object.keys(specs).length === 0) return null;
            
            return (
              <div className="bg-white border border-gray-100 p-5">
                <h3 className="text-xs font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Specifications</h3>
                <div className="space-y-2 text-[11px]">
                  {Object.entries(specs).map(([key, value]) => (
                    <div key={key} className="flex border-b border-gray-50 pb-2 last:border-0">
                      <span className="w-1/2 text-gray-500 capitalize">{key}</span>
                      <span className="w-1/2 font-bold text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Nutrition Info */}
          {(() => {
            if (!product.nutrition || !Object.values(product.nutrition).some(v => v > 0)) return null;
            return (
              <div className="bg-white border border-gray-100 p-5">
                <h3 className="text-xs font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Nutrition (per 100g)</h3>
                <div className="space-y-2 text-[11px]">
                  {Object.entries(product.nutrition).filter(([k,v]) => v > 0).map(([key, value]) => (
                    <div key={key} className="flex border-b border-gray-50 pb-2 last:border-0">
                      <span className="w-1/2 text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="w-1/2 font-bold text-gray-900">{value}{key === 'energy' ? ' kcal' : 'g'}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Customer Reviews Section */}
        <div className="bg-white border border-gray-100 p-5 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-gray-100">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Customer Reviews ({relevantReviews.length})
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {relevantReviews.length > 0
                  ? `Average rating ${prodRating} / 5 based on ${relevantReviews.length} verified review(s)`
                  : 'Verified buyer reviews appear here after order delivery'}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#1F5E3B] bg-emerald-50 border border-emerald-200 px-3 py-1">
              Reviews can be added from Order History after delivery
            </span>
          </div>

          <div className="space-y-3">
            {/* Reviews List (Read-only on Product Details) */}
            <div className="space-y-3">
              {reviewsLoading ? (
                <p className="text-xs text-gray-500">Loading reviews...</p>
              ) : relevantReviews.length === 0 ? (
                <div className="p-5 bg-[#f9f9f9] border border-dashed border-gray-200 text-xs text-gray-500 text-center">
                  No customer reviews yet for {product.name}.
                </div>
              ) : (
                relevantReviews.map((rev) => (
                  <div key={rev._id} className="p-4 border border-gray-100 bg-[#fcfcfc] text-left">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">{rev.user?.name || 'Verified Customer'}</span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5">
                          <ShieldCheck className="w-2.5 h-2.5" /> Verified
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-IN') : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-yellow-500 mb-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`w-3 h-3 ${s <= (rev.rating || 5) ? 'fill-current' : 'text-gray-300'}`} />
                      ))}
                    </div>

                    <p className="text-xs text-gray-700 leading-relaxed">{rev.comment}</p>

                    {rev.vendorReply?.message && (
                      <div className="mt-2.5 pl-3 border-l-2 border-[#1F5E3B] text-[11px] text-gray-600">
                        <span className="font-bold text-[#1F5E3B]">Seller Reply: </span>
                        {rev.vendorReply.message}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer Trust Badges */}
        <div className="bg-white border border-gray-100 p-4 md:p-6 grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#1F5E3B]" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-900">Verified Sellers</h4>
              <p className="text-[9px] text-gray-500">All shops are verified & trusted</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center shrink-0">
              <Droplet className="w-4 h-4 text-[#1F5E3B]" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-900">Quality Guaranteed</h4>
              <p className="text-[9px] text-gray-500">100% pure & tested oils</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 text-[#1F5E3B]" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-900">Fast Delivery</h4>
              <p className="text-[9px] text-gray-500">On-time delivery from nearby shops</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-[#1F5E3B]" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-900">Secure Payments</h4>
              <p className="text-[9px] text-gray-500">100% safe & secure transactions</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
