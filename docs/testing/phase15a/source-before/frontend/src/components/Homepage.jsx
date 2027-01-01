import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import Navbar from './Navbar'
import Footer from './Footer'
import ProductDetailsDrawer from './ProductDetailsDrawer'
import ProductSearchInput from './ProductSearchInput'
import { fetchPublicProducts } from '../ApiServices/publicShopService'
import oilsPodium from '../assets/oils_podium.png'
import scooterPodium from '../assets/scooter_podium.png'
import sunflowerOilImg from '../assets/sunflowerOil.png'
import howItWorksMap from '../assets/how_it_works_map.png'
import howItWorksBasket from '../assets/how_it_works_basket.png'
import howItWorksPayment from '../assets/how_it_works_payment.png'
import howItWorksDelivery from '../assets/how_it_works_delivery.png'
import mustardOilImg from '../assets/MustardOil.png'
import groundnutOilImg from '../assets/GroundnutOil.png'
import coconutOilImg from '../assets/CoconutOil.png'
import oliveOilImg from '../assets/OliveOil.png'
import riceBranOilImg from '../assets/RiceBrainOil.png'
import {
  Leaf,
  HeartPulse,
  Droplet,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShoppingCart,
  Star,
  CheckCircle2,
  Check,
  Store,
  Zap,
  Quote
} from 'lucide-react'

const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Crect width='600' height='600' fill='%23FAF7F0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23C88D28' font-family='sans-serif' font-size='22'%3EPure Oil%3C/text%3E%3C/svg%3E"

const TESTIMONIALS = [
  {
    quote:
      'Excellent quality! The wood-pressed groundnut oil smells like fresh roasted peanuts and makes everyday cooking feel wholesome.',
    name: 'Priya Sharma',
    city: 'Pune',
    rating: 5
  },
  {
    quote:
      'Delivered within a couple of hours from a trusted local ghana near me. Zero adulteration and crystal clear packaging.',
    name: 'Rohan Deshmukh',
    city: 'Mumbai',
    rating: 5
  },
  {
    quote:
      'Switched my entire kitchen to cold-pressed mustard and coconut oils from HealthOil. Great prices and reliable local shops.',
    name: 'Ananya Kulkarni',
    city: 'Nagpur',
    rating: 5
  }
]

function Homepage({
  cartCount = 0,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onOpenNearbyShops,
  onOpenProfile,
  userLocation = 'Pune, Maharashtra',
  onLocationChange
}) {
  const navigate = useNavigate()
  const [deliveryLocation, setDeliveryLocation] = useState(userLocation)
  const [heroSearch, setHeroSearch] = useState('')
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [addedIds, setAddedIds] = useState([])
  const [drawerProduct, setDrawerProduct] = useState(null)
  const [testimonialIdx, setTestimonialIdx] = useState(0)
  const categoryScrollRef = useRef(null)
  const heroRef = useRef(null)
  const animatedSectionsRef = useRef(new Set())

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.hero-curtain', {
        x: 90,
        opacity: 0,
        duration: 0.9,
        ease: 'power4.out'
      })
        .from(
          '.hero-image-reveal',
          {
            clipPath: 'inset(0% 0% 0% 100%)',
            scale: 1.08,
            duration: 1.05,
            ease: 'power4.inOut'
          },
          '-=0.75'
        )
        .from(
          '.hero-badge-reveal',
          {
            y: 18,
            opacity: 0,
            duration: 0.55
          },
          '-=0.75'
        )
        .from(
          '.hero-line-reveal',
          {
            yPercent: 115,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power4.out'
          },
          '-=0.45'
        )
        .from(
          '.hero-copy-reveal',
          {
            y: 22,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1
          },
          '-=0.4'
        )
        .from(
          '.hero-seal-reveal',
          {
            scale: 0.8,
            opacity: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: 'back.out(1.6)'
          },
          '-=0.35'
        )
        .from(
          '.hero-trust-bar',
          {
            y: 28,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out'
          },
          '-=0.3'
        )

      gsap.to('.hero-float-seal', {
        y: -6,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1.1
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const sections = [
      {
        selector: '#categories',
        items: [
          { target: '.reveal-cat-heading', from: { y: 28, opacity: 0 }, to: { y: 0, opacity: 1, duration: 0.6 } },
          { target: '.reveal-cat-card', from: { y: 42, scale: 0.94, opacity: 0 }, to: { y: 0, scale: 1, opacity: 1, duration: 0.6, stagger: 0.08 } }
        ]
      },
      {
        selector: '.reveal-premium-section',
        items: [
          { target: '.reveal-premium-promo', from: { x: -32, opacity: 0 }, to: { x: 0, opacity: 1, duration: 0.65 } },
          { target: '.reveal-premium-card', from: { y: 40, opacity: 0 }, to: { y: 0, opacity: 1, duration: 0.6, stagger: 0.09 } }
        ]
      },
      {
        selector: '.reveal-benefits-section',
        items: [
          { target: '.reveal-benefits-card', from: { x: -36, opacity: 0 }, to: { x: 0, opacity: 1, duration: 0.7 } },
          { target: '.reveal-benefit-item', from: { x: -16, opacity: 0 }, to: { x: 0, opacity: 1, duration: 0.45, stagger: 0.08 } },
          { target: '.reveal-testimonial-card', from: { x: 36, opacity: 0 }, to: { x: 0, opacity: 1, duration: 0.7 } }
        ]
      },
      {
        selector: '#how-it-works',
        items: [
          { target: '.reveal-hiw-heading', from: { y: 24, opacity: 0 }, to: { y: 0, opacity: 1, duration: 0.6 } },
          { target: '.reveal-hiw-card', from: { y: 40, opacity: 0 }, to: { y: 0, opacity: 1, duration: 0.6, stagger: 0.1 } }
        ]
      },
      {
        selector: '.reveal-cta-banner',
        items: [
          { target: '.reveal-cta-banner', from: { y: 30, scale: 0.97, opacity: 0 }, to: { y: 0, scale: 1, opacity: 1, duration: 0.65 } }
        ]
      }
    ]

    const animated = animatedSectionsRef.current

    const animateSection = (section) => {
      if (animated.has(section.selector)) return
      animated.add(section.selector)
      section.items.forEach(({ target, from, to }) => {
        const els = document.querySelectorAll(target)
        if (els.length > 0) {
          gsap.fromTo(els, from, { ...to, ease: 'power3.out', overwrite: 'auto' })
        }
      })
    }

    // Set initial hidden state for un-animated sections
    sections.forEach((section) => {
      if (animated.has(section.selector)) return
      section.items.forEach(({ target, from }) => {
        const els = document.querySelectorAll(target)
        if (els.length > 0) gsap.set(els, from)
      })
    })

    const checkScrollReveals = () => {
      const hasScrolled = window.scrollY > 20
      sections.forEach((section) => {
        if (animated.has(section.selector)) return
        const el = document.querySelector(section.selector)
        if (!el) return
        const rect = el.getBoundingClientRect()
        if (hasScrolled && rect.top <= window.innerHeight * 0.9) {
          animateSection(section)
        }
      })
    }

    // Check once on mount in case page loaded mid-scroll
    if (window.scrollY > 20) {
      checkScrollReveals()
    }

    window.addEventListener('scroll', checkScrollReveals, { passive: true })
    return () => window.removeEventListener('scroll', checkScrollReveals)
  }, [loadingProducts])

  useEffect(() => {
    setDeliveryLocation(userLocation)
  }, [userLocation])

  useEffect(() => {
    let active = true
    const loadFeatured = async () => {
      setLoadingProducts(true)
      try {
        const res = await fetchPublicProducts({ all: true })
        if (!active) return
        if (res?.success && Array.isArray(res.products)) {
          setFeaturedProducts(res.products.slice(0, 4))
        } else {
          setFeaturedProducts([])
        }
      } catch {
        if (active) setFeaturedProducts([])
      } finally {
        if (active) setLoadingProducts(false)
      }
    }
    loadFeatured()
    return () => {
      active = false
    }
  }, [])

  const categories = [
    { name: 'Sunflower Oil', image: sunflowerOilImg },
    { name: 'Olive Oil', image: oliveOilImg },
    { name: 'Groundnut Oil', image: groundnutOilImg },
    { name: 'Coconut Oil', image: coconutOilImg },
    { name: 'Mustard Oil', image: mustardOilImg },
    { name: 'Rice Bran Oil', image: riceBranOilImg }
  ]

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Enter Location',
      description: 'Find verified local oil mills and shops within 15 KM of your home.',
      image: howItWorksMap
    },
    {
      step: '02',
      title: 'Choose Pure Oil',
      description: 'Compare wood-pressed and cold-pressed oils, pack sizes, and prices.',
      image: howItWorksBasket
    },
    {
      step: '03',
      title: 'Place Order',
      description: 'Checkout securely with Razorpay UPI, cards, or netbanking.',
      image: howItWorksPayment
    },
    {
      step: '04',
      title: 'Fresh Delivery',
      description: 'Delivered straight from the local shop to your kitchen doorstep.',
      image: howItWorksDelivery
    }
  ]

  const handleQuickAdd = (product) => {
    if (!onAddToCart) return
    const variant = product.variants?.[0]
    onAddToCart({
      id: product.id || product._id,
      productId: product.id || product._id,
      vendorId: product.vendorId,
      variantId: variant?._id || product.variantId,
      name: product.name,
      storeName: product.storeName,
      price: Number(product.price) || 0,
      mrp: Number(product.mrp) || Number(product.price) || 0,
      image: product.image,
      size: product.size || (variant ? `${variant.size} ${variant.unit}` : '1 Litre'),
      quantity: 1
    })
    const pid = product.id || product._id
    setAddedIds((prev) => [...prev, pid])
    setTimeout(() => {
      setAddedIds((prev) => prev.filter((item) => item !== pid))
    }, 1500)
  }

  const handleQuickBuy = (product) => {
    if (!onBuyNow) return
    const variant = product.variants?.[0]
    onBuyNow({
      id: product.id || product._id,
      productId: product.id || product._id,
      vendorId: product.vendorId,
      variantId: variant?._id || product.variantId,
      name: product.name,
      storeName: product.storeName,
      price: Number(product.price) || 0,
      mrp: Number(product.mrp) || Number(product.price) || 0,
      image: product.image,
      size: product.size || (variant ? `${variant.size} ${variant.unit}` : '1 Litre'),
      quantity: 1
    })
  }

  const currentTestimonial = TESTIMONIALS[testimonialIdx]

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#143320] overflow-x-hidden flex flex-col">
      <Navbar
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        onOpenNearbyShops={onOpenNearbyShops}
        onOpenProfile={onOpenProfile}
        userLocation={userLocation}
      />

      <main ref={heroRef} className="flex-1">
        {/* ================= FULL HERO SECTION ================= */}
        <section id="home" className="relative w-full overflow-visible bg-[#F3EFE4] border-b border-[#143320]/10">
          {/* Curved Botanical Deep Green Backdrop Bleeding Full-Right (Desktop) */}
          <div
            className="hero-curtain hidden lg:block absolute top-0 right-0 bottom-0 w-[52%] bg-[#143320]"
            style={{
              borderTopLeftRadius: '280px',
              borderBottomLeftRadius: '200px'
            }}
          />

          {/* Right-Side Full-Bleed Showcase Image (Desktop) */}
          <div className="hero-image-reveal hidden lg:block absolute top-0 right-0 bottom-0 w-[49%] overflow-hidden pointer-events-none">
            <img
              src={oilsPodium}
              alt="Pure natural cold-pressed cooking oil bottles"
              className="w-full h-full object-cover object-center opacity-95"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#143320] via-[#143320]/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#143320]/70 via-transparent to-[#143320]/20" />
            <div className="hero-seal-reveal hero-float-seal absolute top-8 right-10 bg-[#143320]/80 backdrop-blur-xs border border-[#E3AE3D]/50 text-[#FAF7F0] px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Pure Oil Promise
            </div>
            <div className="hero-seal-reveal absolute bottom-14 right-10 left-12 flex items-center justify-between text-white">
              <span className="font-serif italic text-2xl text-[#F7E3B5] drop-shadow">
                Good Food, Good Health
              </span>
              <span className="bg-[#E3AE3D] text-[#143320] px-3 py-1 rounded-full text-[11px] font-extrabold shadow">
                100% Wood Pressed
              </span>
            </div>
          </div>

          <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 min-h-[460px] lg:min-h-[540px] flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 w-full">
              {/* Left Copy */}
              <div className="lg:col-span-6 text-left space-y-5">
                <span className="hero-badge-reveal inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#DCE6CD] text-[#1F4A2D] text-xs font-bold">
                  <Leaf className="w-3.5 h-3.5 text-[#346E3C]" />
                  Nature&apos;s Best Choice
                </span>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] font-bold text-[#143320] leading-[1.06] tracking-tight">
                  <span className="block overflow-hidden">
                    <span className="hero-line-reveal block">Healthy Oils</span>
                  </span>
                  <span className="block overflow-hidden">
                    <span className="hero-line-reveal block">
                      for a <span className="text-[#D49B35]">Healthy You</span>
                    </span>
                  </span>
                </h1>

                <p className="hero-copy-reveal text-sm sm:text-base text-[#4B6354] max-w-md leading-relaxed">
                  Pure, natural, and nutritious cold-pressed cooking oils from trusted local shops, delivered within 15 KM.
                </p>

                {/* Product Search & Primary CTA */}
                <div className="hero-copy-reveal relative z-30 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-lg pt-1">
                  <ProductSearchInput
                    value={heroSearch}
                    onChange={setHeroSearch}
                    onSelectProduct={(product, normalized) => {
                      const prodId = normalized?.id || product?._id || product?.id
                      if (prodId) {
                        navigate(`/products?productId=${prodId}`)
                      } else {
                        navigate(`/products?search=${encodeURIComponent(normalized?.name || '')}`)
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    onSubmit={(q) => {
                      const clean = (q || '').trim()
                      navigate(clean ? `/products?search=${encodeURIComponent(clean)}` : '/products')
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    placeholder="Search pure oils, brands, or shops..."
                    containerClassName="flex-1"
                    wrapperClassName="flex items-center bg-white border border-[#143320]/15 focus-within:border-[#C88D28] rounded-full px-4 py-3 shadow-2xs transition-colors"
                    inputClassName="w-full bg-transparent text-xs sm:text-sm text-[#143320] placeholder-[#7B8F82] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (deliveryLocation.trim() && onLocationChange) {
                        onLocationChange(deliveryLocation)
                      }
                      const clean = heroSearch.trim()
                      navigate(clean ? `/products?search=${encodeURIComponent(clean)}` : '/products')
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-[#E3AE3D] hover:bg-[#D49B35] active:scale-[0.98] text-[#143320] font-bold text-xs sm:text-sm px-7 py-3.5 rounded-full shadow-sm transition-all cursor-pointer shrink-0"
                  >
                    Shop Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="hero-copy-reveal flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold text-[#365240]">
                  <span className="inline-flex items-center gap-1.5 text-[#143320]">
                    <MapPin className="w-3.5 h-3.5 text-[#C88D28]" />
                    {deliveryLocation}
                  </span>
                  <span className="text-[#143320]/25">•</span>
                  <button
                    type="button"
                    onClick={onOpenNearbyShops}
                    className="inline-flex items-center gap-1.5 hover:text-[#C88D28] underline underline-offset-4 cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Browse Nearby Shops (15 KM)
                  </button>
                  <span className="text-[#143320]/25">•</span>
                  <span>Zero Preservatives • Lab Tested</span>
                </div>
              </div>

              {/* Mobile / Tablet Showcase Image */}
              <div className="lg:hidden relative rounded-3xl overflow-hidden shadow-lg border border-[#D49B35]/30 bg-[#143320]">
                <img
                  src={oilsPodium}
                  alt="Pure natural cold-pressed cooking oil bottles"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#143320]/70 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs">
                  <span className="font-serif italic text-base text-[#F7E3B5]">
                    Good Food, Good Health
                  </span>
                  <span className="bg-[#E3AE3D] text-[#143320] px-2.5 py-1 rounded-full text-[10px] font-extrabold">
                    100% Wood Pressed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Floating 4-Item Trust Bar */}
        <div className="hero-trust-bar max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-7 mb-4">
          <div className="bg-white border border-[#143320]/10 rounded-2xl shadow-md px-5 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:divide-x lg:divide-[#143320]/10">
            <div className="flex items-center gap-3 lg:pr-4">
              <div className="w-10 h-10 rounded-full bg-[#E9EFE0] text-[#1F5E3B] flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-[#143320]">100% Natural</p>
                <p className="text-[11px] text-[#5C7365]">No Chemicals</p>
              </div>
            </div>

            <div className="flex items-center gap-3 lg:px-4">
              <div className="w-10 h-10 rounded-full bg-[#E9EFE0] text-[#1F5E3B] flex items-center justify-center shrink-0">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-[#143320]">Supports Heart</p>
                <p className="text-[11px] text-[#5C7365]">Health &amp; Vitality</p>
              </div>
            </div>

            <div className="flex items-center gap-3 lg:px-4">
              <div className="w-10 h-10 rounded-full bg-[#E9EFE0] text-[#1F5E3B] flex items-center justify-center shrink-0">
                <Droplet className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-[#143320]">Rich in Essential</p>
                <p className="text-[11px] text-[#5C7365]">Natural Nutrients</p>
              </div>
            </div>

            <div className="flex items-center gap-3 lg:pl-4">
              <div className="w-10 h-10 rounded-full bg-[#E9EFE0] text-[#1F5E3B] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-[#143320]">Trusted Quality</p>
                <p className="text-[11px] text-[#5C7365]">Guaranteed Pure</p>
              </div>
            </div>
          </div>
        </div>

        {/* ================= SHOP BY OIL TYPE ================= */}
        <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="reveal-cat-heading flex items-center justify-center gap-4 mb-8">
            <div className="h-[1px] w-14 sm:w-24 bg-[#143320]/20" />
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#143320] text-center">
              Shop by Oil Type
            </h2>
            <div className="h-[1px] w-14 sm:w-24 bg-[#143320]/20" />
          </div>

          <div className="relative">
            <div
              ref={categoryScrollRef}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    navigate(`/products?category=${encodeURIComponent(cat.name)}`)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="reveal-cat-card group bg-white border border-[#143320]/10 hover:border-[#C88D28] rounded-t-[80px] rounded-b-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 text-left cursor-pointer flex flex-col"
                >
                  <div className="h-32 sm:h-36 w-full bg-[#F6F2E7] overflow-hidden flex items-center justify-center p-2">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover rounded-t-[72px] group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="px-3 py-2.5 bg-[#EFEAD9] flex items-center justify-between gap-2 mt-auto">
                    <span className="text-xs font-bold text-[#143320] truncate">
                      {cat.name}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-[#143320] group-hover:bg-[#C88D28] text-white flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ================= OUR PREMIUM OILS (LIVE PRODUCTS) ================= */}
        <section className="reveal-premium-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Featured Promo Card */}
            <div className="reveal-premium-promo bg-[#E5ECD8] border border-[#143320]/10 rounded-2xl p-6 flex flex-col justify-between text-left relative overflow-hidden">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#346E3C] mb-2">
                  Fresh Harvest
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#143320] leading-tight">
                  Our Premium Oils
                </h2>
                <p className="text-xs text-[#3C5646] mt-3 leading-relaxed">
                  Discover the goodness of nature in every drop. Sourced directly from verified local mills.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigate('/products')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="mt-6 inline-flex items-center justify-center gap-2 bg-[#143320] hover:bg-[#1E472D] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer w-fit"
              >
                Explore All Products
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4 Live Product Cards */}
            {loadingProducts ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#143320]/10 rounded-2xl p-4 h-72 animate-pulse flex flex-col justify-between"
                >
                  <div className="h-32 bg-[#F3EFE4] rounded-xl" />
                  <div className="space-y-2">
                    <div className="h-4 bg-[#F3EFE4] rounded w-3/4" />
                    <div className="h-3 bg-[#F3EFE4] rounded w-1/2" />
                    <div className="h-8 bg-[#F3EFE4] rounded-xl w-full" />
                  </div>
                </div>
              ))
            ) : featuredProducts.length === 0 ? (
              <div className="lg:col-span-4 bg-white border border-[#143320]/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
                <p className="text-sm font-semibold text-[#143320]">
                  Browse our full catalog of cold-pressed oils
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/products')}
                  className="mt-3 px-5 py-2.5 bg-[#143320] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  View All Oils
                </button>
              </div>
            ) : (
              featuredProducts.map((product) => {
                const pid = product.id || product._id
                const price = Number(product.price) || 0
                const mrp = Number(product.mrp) || price
                const discountPct =
                  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0
                const isAdded = addedIds.includes(pid)

                return (
                  <div
                    key={pid}
                    onClick={() => setDrawerProduct(product)}
                    className="reveal-premium-card group bg-white border border-[#143320]/10 hover:border-[#C88D28] rounded-2xl p-4 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between text-left cursor-pointer"
                  >
                    <div>
                      {/* Image + Discount Pill */}
                      <div className="relative h-36 bg-[#FAF7F0] rounded-xl overflow-hidden flex items-center justify-center p-3 mb-3">
                        {discountPct > 0 && (
                          <span className="absolute top-2 right-2 bg-[#1F5E3B] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {discountPct}% OFF
                          </span>
                        )}
                        <img
                          src={product.image || FALLBACK_PRODUCT_IMG}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMG
                          }}
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <h3 className="font-sans text-sm font-bold text-[#143320] line-clamp-2 leading-snug">
                        {product.name}
                      </h3>

                      {product.storeName && (
                        <p className="text-[11px] text-[#5C7365] mt-1 flex items-center gap-1 truncate">
                          <Store className="w-3 h-3 text-[#C88D28] shrink-0" />
                          <span className="truncate">{product.storeName}</span>
                        </p>
                      )}

                      <div className="flex items-center gap-1 mt-1.5 text-[11px] text-[#5C7365]">
                        <Star className="w-3.5 h-3.5 text-[#E3AE3D] fill-[#E3AE3D]" />
                        <span className="font-bold text-[#143320]">
                          {product.rating || '4.8'}
                        </span>
                        {product.size && (
                          <span className="text-[#7B8F82]">• {product.size}</span>
                        )}
                      </div>
                    </div>

                    {/* Price + Actions */}
                    <div className="pt-3 mt-3 border-t border-[#143320]/8 space-y-2.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-[#C88D28]">
                          ₹{price}
                        </span>
                        {mrp > price && (
                          <span className="text-xs text-[#8AA093] line-through">
                            ₹{mrp}
                          </span>
                        )}
                      </div>

                      <div
                        className="grid grid-cols-2 gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                            isAdded
                              ? 'bg-[#1F5E3B] text-white'
                              : 'bg-[#143320] hover:bg-[#1E472D] text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3 h-3" /> Added
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3 h-3" /> Add
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickBuy(product)}
                          className="py-2 px-2 rounded-lg text-[11px] font-bold bg-[#E3AE3D] hover:bg-[#D49B35] text-[#143320] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <Zap className="w-3 h-3" /> Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {/* ================= HEALTH BENEFITS & TESTIMONIALS ================= */}
        <section className="reveal-benefits-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Health Benefits */}
            <div className="reveal-benefits-card lg:col-span-7 bg-white border border-[#143320]/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-2xs text-left">
              <div className="flex-1 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#346E3C]">
                  Why Cold-Pressed?
                </span>
                <h2 className="font-serif text-3xl font-bold text-[#143320]">
                  Health Benefits
                </h2>
                <p className="text-xs sm:text-sm text-[#4B6354]">
                  A healthier you, naturally—unrefined oils that retain natural antioxidants and aroma.
                </p>
                <ul className="space-y-2 pt-1 text-xs sm:text-sm font-semibold text-[#143320]">
                  <li className="reveal-benefit-item flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1F5E3B] shrink-0" />
                    Supports Heart Health
                  </li>
                  <li className="reveal-benefit-item flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1F5E3B] shrink-0" />
                    Boosts Natural Immunity
                  </li>
                  <li className="reveal-benefit-item flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1F5E3B] shrink-0" />
                    Rich in Vitamins E &amp; A
                  </li>
                  <li className="reveal-benefit-item flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1F5E3B] shrink-0" />
                    Good for Skin &amp; Hair
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="mt-2 inline-flex items-center gap-1.5 bg-[#143320] hover:bg-[#1E472D] text-white text-xs font-bold px-5 py-2.5 rounded-full transition-colors cursor-pointer"
                >
                  Learn More
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full sm:w-52 h-52 rounded-2xl overflow-hidden bg-[#143320] shrink-0 relative border border-[#D49B35]/30">
                <img
                  src={scooterPodium}
                  alt="Fast local delivery within 15 KM"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#143320] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-[10px] uppercase tracking-wider text-[#E3AE3D] font-bold">
                    Local Delivery
                  </p>
                  <p className="text-sm font-bold">Within 15 KM</p>
                </div>
              </div>
            </div>

            {/* What Customers Say */}
            <div className="reveal-testimonial-card lg:col-span-5 bg-[#E5ECD8] border border-[#143320]/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#143320]">
                    What Customers Say
                  </h2>
                  <Quote className="w-6 h-6 text-[#6D8F4B]" />
                </div>

                <p className="text-sm text-[#233D2D] leading-relaxed italic min-h-[72px]">
                  &ldquo;{currentTestimonial.quote}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between pt-5 mt-4 border-t border-[#143320]/10">
                <div>
                  <p className="text-sm font-bold text-[#143320]">
                    — {currentTestimonial.name} ({currentTestimonial.city})
                  </p>
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: currentTestimonial.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 text-[#E3AE3D] fill-[#E3AE3D]"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() =>
                      setTestimonialIdx((prev) =>
                        prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
                      )
                    }
                    className="w-8 h-8 rounded-full bg-white hover:bg-[#143320] text-[#143320] hover:text-white border border-[#143320]/15 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() =>
                      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)
                    }
                    className="w-8 h-8 rounded-full bg-[#143320] hover:bg-[#1E472D] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="reveal-hiw-heading text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-1.5">
              <div className="w-10 h-[1px] bg-[#143320]/25" />
              <h2 className="font-serif text-3xl font-bold text-[#143320]">
                How It Works
              </h2>
              <div className="w-10 h-[1px] bg-[#143320]/25" />
            </div>
            <p className="text-xs sm:text-sm text-[#4B6354]">
              Pure, fresh cooking oil delivered to your kitchen in 4 simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {howItWorksSteps.map((item, idx) => (
              <div
                key={item.step}
                className="reveal-hiw-card bg-white border border-[#143320]/10 hover:border-[#C88D28] rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-8 h-8 rounded-full bg-[#143320] text-[#E3AE3D] font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#C88D28]">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="font-sans font-bold text-sm text-[#143320] mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#4B6354] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 h-28 rounded-xl bg-[#FAF7F0] flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain mix-blend-multiply"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= BOTTOM CTA BANNER ================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="reveal-cta-banner bg-[#143320] rounded-3xl px-6 sm:px-10 py-6 sm:py-7 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md border border-[#D49B35]/25">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="hidden sm:flex w-10 h-10 rounded-full bg-[#1F5E3B] items-center justify-center text-[#8CC665] shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Live Healthy. Choose <span className="text-[#E3AE3D]">HealthOil.</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                navigate('/products')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="inline-flex items-center gap-2 bg-[#E3AE3D] hover:bg-[#D49B35] text-[#143320] font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-colors cursor-pointer shrink-0"
            >
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <Footer />

      {/* Product Quick View Drawer */}
      <ProductDetailsDrawer
        isOpen={Boolean(drawerProduct)}
        onClose={() => setDrawerProduct(null)}
        product={drawerProduct}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
      />
    </div>
  )
}

export default Homepage
