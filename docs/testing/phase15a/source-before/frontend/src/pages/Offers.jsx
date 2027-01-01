import { useState, useEffect } from 'react'
import { Tag, Store, ShoppingBag, Check, Copy, Sparkles } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductDetailsDrawer from '../components/ProductDetailsDrawer'
import { fetchPublicProducts } from '../ApiServices/publicShopService'

const COUPONS = [
  { code: 'HELTHOIL', title: 'Flat ₹317 Off', desc: 'Applicable on orders above ₹318' },
  { code: 'GOLDEN10', title: 'Golden Member Deal', desc: 'Flat ₹317 Off on pure cold-pressed oils' }
]

export default function Offers({
  onAddToCart,
  onBuyNow,
  cartCount,
  onOpenCart,
  onOpenNearbyShops,
  onOpenProfile,
  userLocation
}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState('')
  const [drawerProduct, setDrawerProduct] = useState(null)

  useEffect(() => {
    let active = true
    fetchPublicProducts({ all: true })
      .then((res) => {
        if (!active) return
        if (res?.success && Array.isArray(res.products)) {
          const discounted = res.products.filter((p) => p.mrp > p.price)
          setProducts(discounted.length > 0 ? discounted : res.products.slice(0, 12))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(''), 1800)
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#143320] flex flex-col">
      <Navbar
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        onOpenNearbyShops={onOpenNearbyShops}
        onOpenProfile={onOpenProfile}
        userLocation={userLocation}
      />

      <section className="bg-[#143320] text-white border-b border-[#C88D28]/30 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C88D28]/15 border border-[#C88D28]/35 text-[#E3AE3D] text-[11px] font-bold uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Exclusive Deals
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Offers &amp; <span className="text-[#C88D28]">Deals</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl">
            Save on pure cold-pressed and wood-pressed cooking oils from verified local vendors.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Coupon Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {COUPONS.map((c) => (
            <div
              key={c.code}
              className="bg-[#fdfcf9] border border-[#C88D28]/30 rounded-2xl p-5 flex items-center justify-between gap-4 shadow-xs"
            >
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#C88D28]">
                  <Tag className="w-3 h-3" /> Promo Code
                </span>
                <h3 className="font-serif font-bold text-lg text-[#143320] mt-0.5">{c.title}</h3>
                <p className="text-xs text-gray-600 mt-0.5">{c.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => copyCode(c.code)}
                className="px-4 py-2 rounded-xl bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copiedCode === c.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode === c.code ? 'Copied' : c.code}</span>
              </button>
            </div>
          ))}
        </div>

        {/* Discounted Products */}
        <div className="text-left">
          <h2 className="text-xl font-serif font-bold text-[#143320] mb-4">Top Discounted Oils</h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-3xl p-4 h-72 animate-pulse border border-[#C88D28]/15" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((p) => {
                const discountPct = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0
                const cartItem = {
                  id: p.id,
                  name: p.name,
                  brand: p.storeName || p.brandName || 'HealthOil',
                  variant: p.size,
                  price: p.price,
                  mrp: p.mrp,
                  qty: 1,
                  image: p.image,
                  vendorId: p.vendorId || p.vendor
                }

                return (
                  <div
                    key={p.id}
                    onClick={() => setDrawerProduct(p)}
                    className="bg-[#fdfcf9] border border-[#C88D28]/25 hover:border-[#C88D28]/65 rounded-3xl p-4 flex flex-col justify-between shadow-xs hover:shadow-lg transition-all cursor-pointer"
                  >
                    <div>
                      <div className="relative h-44 rounded-2xl bg-[#FAF7F0]/70 overflow-hidden mb-3 flex items-center justify-center">
                        {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover" />}
                        {discountPct > 0 && (
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#C88D28] text-[#143320] text-[10px] font-extrabold">
                            {discountPct}% OFF
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-[#143320] line-clamp-2 mb-1">{p.name}</h3>
                      <p className="text-[11px] text-gray-600 flex items-center gap-1 mb-3">
                        <Store className="w-3 h-3 text-[#C88D28]" />
                        <span className="truncate">{p.storeName || p.brandName}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#C88D28]/15 space-y-2.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-extrabold text-[#143320]">₹{p.price}</span>
                        {p.mrp > p.price && <span className="text-xs text-gray-400 line-through">₹{p.mrp}</span>}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToCart(cartItem)}
                          className="flex-1 py-2 rounded-xl border border-[#143320] text-[#143320] text-xs font-bold hover:bg-[#FAF7F0] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Add
                        </button>
                        <button
                          type="button"
                          onClick={() => onBuyNow(cartItem)}
                          className="flex-1 py-2 rounded-xl bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] text-xs font-bold cursor-pointer"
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
        </div>
      </main>

      <Footer />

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
