import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search, Store, ShoppingBag, Check, Leaf, SlidersHorizontal,
  X, Plus, Minus, ArrowUpDown, Package
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductDetailsDrawer from '../components/ProductDetailsDrawer'
import ProductSearchInput from '../components/ProductSearchInput'
import { fetchPublicProducts } from '../ApiServices/publicShopService'

const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23FAF4E8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23b89547' font-family='sans-serif' font-size='22'%3EPure Oil%3C/text%3E%3C/svg%3E"

export default function Products({
  onAddToCart,
  onBuyNow,
  cartCount,
  onOpenCart,
  onOpenNearbyShops,
  onOpenProfile,
  onSelectShop,
  userLocation
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'All'
  const initialSearch = searchParams.get('search') || ''
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All'
    const paramSearch = searchParams.get('search') || ''
    setSelectedCategory(paramCat)
    if (paramSearch) setSearchQuery(paramSearch)
  }, [searchParams])
  const [selectedVendor, setSelectedVendor] = useState('All')
  const [organicOnly, setOrganicOnly] = useState(false)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState('featured')
  const [quantities, setQuantities] = useState({})
  const [addedIds, setAddedIds] = useState([])
  const [drawerProduct, setDrawerProduct] = useState(null)

  useEffect(() => {
    const paramProductId = searchParams.get('productId')
    if (!paramProductId || products.length === 0) return
    const matched = products.find(p => String(p._id || p.id) === String(paramProductId))
    if (matched) {
      setDrawerProduct(matched)
    }
  }, [searchParams, products])

  useEffect(() => {
    let active = true
    const loadProducts = async () => {
      setLoading(true)
      const res = await fetchPublicProducts({ all: true })
      if (!active) return
      if (res?.success && Array.isArray(res.products)) {
        setProducts(res.products)
      } else {
        setProducts([])
      }
      setLoading(false)
    }
    loadProducts()
    return () => { active = false }
  }, [])

  const categories = useMemo(() => {
    const types = Array.from(
      new Set(products.map(p => (p.oilType || '').trim()).filter(Boolean))
    ).sort()
    if (
      selectedCategory !== 'All' &&
      !types.some(t => t.toLowerCase() === selectedCategory.toLowerCase())
    ) {
      types.unshift(selectedCategory)
    }
    return ['All', ...types]
  }, [products, selectedCategory])

  const vendors = useMemo(() => {
    const names = Array.from(
      new Set(products.map(p => (p.storeName || '').trim()).filter(Boolean))
    ).sort()
    return ['All', ...names]
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const selCatLower = selectedCategory.trim().toLowerCase()
    const selCatKeyword = selCatLower.replace(/\s*oil$/i, '').trim()

    const list = products.filter(p => {
      const matchesSearch = !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.brandName || '').toLowerCase().includes(q) ||
        (p.oilType || '').toLowerCase().includes(q) ||
        (p.storeName || '').toLowerCase().includes(q)

      const pOilType = (p.oilType || '').trim().toLowerCase()
      const pName = (p.name || '').trim().toLowerCase()
      const matchesCategory =
        selectedCategory === 'All' ||
        pOilType === selCatLower ||
        (selCatKeyword && (pOilType.includes(selCatKeyword) || pName.includes(selCatKeyword)))

      const matchesVendor = selectedVendor === 'All' || (p.storeName || '').trim() === selectedVendor
      const matchesOrganic = !organicOnly || p.isOrganic
      const matchesStock = !inStockOnly || p.inStock

      return matchesSearch && matchesCategory && matchesVendor && matchesOrganic && matchesStock
    })

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0))
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0))
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    }
    return list
  }, [products, searchQuery, selectedCategory, selectedVendor, organicOnly, inStockOnly, sortBy])

  const handleQtyChange = (productId, delta, e) => {
    e?.stopPropagation()
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(1, (prev[productId] || 1) + delta)
    }))
  }

  const buildCartItem = (product) => ({
    id: product.id,
    name: product.name,
    brand: product.storeName || product.brandName || 'HealthOil',
    variant: product.size,
    price: product.price,
    mrp: product.mrp,
    qty: quantities[product.id] || 1,
    image: product.image,
    vendorId: product.vendorId || product.vendor
  })

  const handleAddToCartClick = async (product, e) => {
    e?.stopPropagation()
    if (!product.inStock) return
    const ok = await onAddToCart(buildCartItem(product))
    if (!ok) return
    setAddedIds(prev => [...prev, product.id])
    setTimeout(() => {
      setAddedIds(prev => prev.filter(id => id !== product.id))
    }, 1800)
  }

  const handleVisitVendor = (product, e) => {
    e?.stopPropagation()
    const vId = product.vendorId || product.vendor
    if (!vId || !onSelectShop) return
    onSelectShop({
      id: vId,
      name: product.storeName || product.brandName || 'Vendor Shop',
      banner: product.vendorBanner || '',
      logo: product.vendorLogo || ''
    })
  }

  const clearAllFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    searchParams.delete('category')
    setSearchParams(searchParams, { replace: true })
    setSelectedVendor('All')
    setOrganicOnly(false)
    setInStockOnly(false)
    setSortBy('featured')
  }

  const hasActiveFilters = searchQuery || selectedCategory !== 'All' || selectedVendor !== 'All' || organicOnly || inStockOnly || sortBy !== 'featured'

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#143320] flex flex-col">
      <Navbar
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        onOpenNearbyShops={onOpenNearbyShops}
        onOpenProfile={onOpenProfile}
        userLocation={userLocation}
      />

      {/* Hero Header */}
      <section className="bg-[#143320] text-white border-b border-[#C88D28]/30 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C88D28]/15 border border-[#C88D28]/35 text-[#E3AE3D] text-[11px] font-bold uppercase tracking-widest mb-3">
                Pure &amp; Verified Collection
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
                All Cooking <span className="text-[#C88D28]">Oils &amp; Products</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl">
                Explore pure cold-pressed and traditional oils directly from trusted local vendors.
              </p>
            </div>

            {/* Search Input with Live Product Suggestions */}
            <div className="w-full md:w-96">
              <ProductSearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                products={products}
                dark={true}
                onSelectProduct={(product, normalized) => {
                  setSearchQuery(normalized?.name || '')
                  setDrawerProduct(product)
                }}
                placeholder="Search oil, brand, or vendor..."
                wrapperClassName="flex items-center bg-[#010a06]/80 border border-[#C88D28]/40 rounded-2xl px-4 py-2.5 shadow-lg"
                iconClassName="w-4 h-4 text-[#C88D28] mr-3 shrink-0"
                inputClassName="w-full bg-transparent text-sm text-white placeholder-gray-400 focus:outline-none"
                clearBtnClassName="text-gray-400 hover:text-white ml-2 cursor-pointer shrink-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter & Sort Bar */}
        <div className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-2xl p-4 mb-6 shadow-xs space-y-4">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#143320] uppercase tracking-wider shrink-0 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C88D28]" />
              Oil Type:
            </span>
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat)
                  if (cat === 'All') {
                    searchParams.delete('category')
                    setSearchParams(searchParams, { replace: true })
                  } else {
                    setSearchParams({ category: cat }, { replace: true })
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#143320] text-[#FAF7F0] shadow-xs'
                    : 'bg-[#FAF7F0] text-[#143320] border border-[#C88D28]/25 hover:border-[#C88D28]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Secondary Filters Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#C88D28]/15">
            <div className="flex flex-wrap items-center gap-3">
              {/* Vendor Dropdown */}
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-[#C88D28]" />
                <select
                  value={selectedVendor}
                  onChange={(e) => setSelectedVendor(e.target.value)}
                  className="bg-white border border-[#C88D28]/30 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#143320] outline-none focus:border-[#143320] cursor-pointer"
                >
                  {vendors.map(v => (
                    <option key={v} value={v}>
                      {v === 'All' ? 'All Vendors' : v}
                    </option>
                  ))}
                </select>
              </div>

              {/* Organic Toggle */}
              <button
                type="button"
                onClick={() => setOrganicOnly(prev => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  organicOnly
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-[#143320] border-[#C88D28]/30 hover:border-[#C88D28]'
                }`}
              >
                <Leaf className="w-3.5 h-3.5" />
                Organic Only
              </button>

              {/* In Stock Toggle */}
              <button
                type="button"
                onClick={() => setInStockOnly(prev => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  inStockOnly
                    ? 'bg-[#143320] text-[#FAF7F0] border-[#143320]'
                    : 'bg-white text-[#143320] border-[#C88D28]/30 hover:border-[#C88D28]'
                }`}
              >
                In Stock Only
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-[#C88D28] hover:text-[#143320] underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Count & Sort */}
            <div className="flex items-center gap-3 ml-auto">
              <span className="text-xs text-gray-600 font-medium">
                Showing <strong className="text-[#143320]">{filteredProducts.length}</strong> of {products.length} products
              </span>
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#C88D28]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-[#C88D28]/30 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#143320] outline-none focus:border-[#143320] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-3xl border border-[#C88D28]/15 p-4 animate-pulse">
                <div className="h-48 bg-[#FAF7F0] rounded-2xl mb-4" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-1/2 mb-4" />
                <div className="h-9 bg-gray-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-12 text-center shadow-xs">
            <Package className="w-12 h-12 text-[#C88D28] mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-serif font-bold text-[#143320] mb-1">No products match your filters</h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-5">
              Try clearing your search or selecting another oil type or vendor.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-5 py-2.5 bg-[#143320] text-[#FAF7F0] hover:bg-[#C88D28] hover:text-[#143320] rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const discountPct = product.mrp > product.price
                ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
                : 0
              const isAdded = addedIds.includes(product.id)
              const qty = quantities[product.id] || 1

              return (
                <div
                  key={product.id}
                  onClick={() => setDrawerProduct(product)}
                  className="group bg-[#fdfcf9] border border-[#C88D28]/20 hover:border-[#C88D28]/65 rounded-3xl p-4 shadow-xs hover:shadow-xl hover:shadow-[#143320]/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {/* Image */}
                    <div className="relative h-48 w-full rounded-2xl bg-[#FAF7F0]/70 border border-[#C88D28]/10 overflow-hidden mb-3.5 flex items-center justify-center">
                      <img
                        src={product.image || FALLBACK_PRODUCT_IMG}
                        alt={product.name}
                        onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_PRODUCT_IMG }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Top Badges */}
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                        {product.isOrganic && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold shadow-xs">
                            <Leaf className="w-2.5 h-2.5" /> Organic
                          </span>
                        )}
                        {discountPct > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#C88D28] text-[#143320] text-[10px] font-extrabold shadow-xs">
                            {discountPct}% OFF
                          </span>
                        )}
                      </div>

                      {!product.inStock && (
                        <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                          <span className="px-3 py-1 rounded-full bg-white text-red-600 text-xs font-bold">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Oil Type & Size */}
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#C88D28] mb-1">
                      <span className="truncate">{product.oilType || 'Pure Cooking Oil'}</span>
                      <span className="text-gray-500 shrink-0">{product.size}</span>
                    </div>

                    {/* Product Name */}
                    <h3 className="font-bold text-[#143320] text-sm sm:text-base leading-snug line-clamp-2 mb-2 group-hover:text-[#143320]">
                      {product.name}
                    </h3>

                    {/* Vendor Name Below Product */}
                    <button
                      type="button"
                      onClick={(e) => handleVisitVendor(product, e)}
                      title={`Visit ${product.storeName || 'Vendor'} shop`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F0] border border-[#C88D28]/20 hover:border-[#C88D28] text-xs font-semibold text-[#143320] mb-3 max-w-full cursor-pointer transition-colors"
                    >
                      <Store className="w-3.5 h-3.5 text-[#C88D28] shrink-0" />
                      <span className="truncate">{product.storeName || product.brandName || 'Verified Vendor'}</span>
                    </button>
                  </div>

                  {/* Price & Actions */}
                  <div className="pt-3 border-t border-[#C88D28]/15 space-y-2.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-extrabold text-[#143320]">₹{product.price}</span>
                        {product.mrp > product.price && (
                          <span className="text-xs text-gray-400 line-through">₹{product.mrp}</span>
                        )}
                      </div>

                      {product.inStock && (
                        <div className="flex items-center border border-[#C88D28]/30 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={(e) => handleQtyChange(product.id, -1, e)}
                            className="p-1.5 text-gray-600 hover:text-[#143320] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-[#143320]">{qty}</span>
                          <button
                            type="button"
                            onClick={(e) => handleQtyChange(product.id, 1, e)}
                            className="p-1.5 text-gray-600 hover:text-[#143320] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={(e) => handleAddToCartClick(product, e)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          isAdded
                            ? 'bg-emerald-700 border-emerald-700 text-white'
                            : 'bg-white border-[#143320] text-[#143320] hover:bg-[#FAF7F0]'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" /> Add
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (product.inStock && onBuyNow) {
                            onBuyNow(buildCartItem(product))
                          }
                        }}
                        className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <Footer />

      {/* Product Details Drawer */}
      <ProductDetailsDrawer
        product={drawerProduct}
        shop={drawerProduct ? {
          id: drawerProduct.vendorId || drawerProduct.vendor,
          name: drawerProduct.storeName || drawerProduct.brandName || 'Verified Vendor',
          banner: drawerProduct.vendorBanner || '',
          logo: drawerProduct.vendorLogo || ''
        } : null}
        isOpen={!!drawerProduct}
        onClose={() => setDrawerProduct(null)}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
      />
    </div>
  )
}
