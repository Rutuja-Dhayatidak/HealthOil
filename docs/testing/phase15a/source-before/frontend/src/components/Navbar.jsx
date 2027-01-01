import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import logo from '../assets/download.png'
import {
  Loader2,
  MapPin,
  User,
  ShoppingCart,
  Menu,
  X,
  Truck,
  Leaf,
  ShieldCheck
} from 'lucide-react'

function Navbar({
  cartCount = 0,
  onOpenCart,
  onOpenNearbyShops,
  onOpenProfile,
  userLocation = 'Pune, Maharashtra'
}) {
  const navigate = useNavigate()
  const routerLocation = useLocation()
  const [activeTab, setActiveTab] = useState('Home')
  const [currentLocation, setCurrentLocation] = useState(userLocation)
  const [isLocating, setIsLocating] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    setCurrentLocation(userLocation)
  }, [userLocation])

  useEffect(() => {
    if (routerLocation.pathname === '/products') {
      setActiveTab('Shop')
    } else if (
      routerLocation.pathname === '/nearby-shops' ||
      routerLocation.pathname === '/shop-details'
    ) {
      setActiveTab('Nearby Shops')
    } else if (routerLocation.pathname === '/offers') {
      setActiveTab('Offers')
    } else if (routerLocation.pathname === '/about') {
      setActiveTab('About')
    } else if (routerLocation.pathname === '/contact') {
      setActiveTab('Contact')
    } else if (routerLocation.pathname === '/') {
      setActiveTab('Home')
    } else {
      setActiveTab('')
    }
  }, [routerLocation.pathname])

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      return
    }
    setIsLocating(true)
    setCurrentLocation('Locating...')
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          )
          const data = await res.json()
          if (data && data.address) {
            const city =
              data.address.city ||
              data.address.town ||
              data.address.village ||
              data.address.county ||
              'Pune'
            const state = data.address.state || 'Maharashtra'
            const newLoc = `${city}, ${state}`
            setCurrentLocation(newLoc)
            localStorage.setItem('userLocation', newLoc)
            window.dispatchEvent(new CustomEvent('location-changed', { detail: newLoc }))
          } else {
            setCurrentLocation(userLocation)
          }
        } catch (error) {
          console.error('Error fetching location details:', error)
          setCurrentLocation(userLocation)
        } finally {
          setIsLocating(false)
        }
      },
      () => {
        setCurrentLocation(userLocation)
        setIsLocating(false)
      }
    )
  }

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Shop', href: '/products', route: '/products' },
    { name: 'Nearby Shops', href: '/nearby-shops', action: 'nearby' },
    { name: 'About', href: '/about', route: '/about' },
    { name: 'Offers', href: '/offers', route: '/offers' },
    { name: 'Contact', href: '/contact', route: '/contact' }
  ]

  const handleNavClick = (e, link) => {
    e.preventDefault()
    setActiveTab(link.name)
    setIsMobileMenuOpen(false)
    if (link.action === 'nearby') {
      if (onOpenNearbyShops) onOpenNearbyShops()
      else navigate('/nearby-shops')
      return
    }
    if (link.route) {
      navigate(link.route)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const targetId = link.href.replace('#', '')
    if (routerLocation.pathname !== '/') {
      navigate('/')
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return
    }
    if (link.name === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Announcement Strip */}
      <div className="bg-[#143320] text-[#FAF7F0] text-[11px] font-medium py-2 px-4 border-b border-[#D49B35]/20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-1">
          <div className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-[#E3AE3D]" />
            <span>Free Shipping on Orders above ₹999</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-[#8CC665]" />
            <span>100% Pure &amp; Natural Cold-Pressed Oils</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E3AE3D]" />
            <span>Secure &amp; Trusted Local Shops</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#143320]/10 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 gap-4">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => {
                navigate('/')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="flex items-center gap-2.5 cursor-pointer group shrink-0"
            >
              <img
                src={logo}
                alt="HealthOil"
                className="h-11 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <div className="text-left leading-none">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#143320] block">
                  Health<span className="text-[#C88D28]">Oil</span>
                </span>
                <span className="text-[9px] font-semibold tracking-wider uppercase text-[#4B6354] block mt-0.5">
                  Pure Goodness. Better Life.
                </span>
              </div>
            </button>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-1.5">
              {navLinks.map((link) => {
                const isActive = activeTab === link.name
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-[#143320] text-[#FAF7F0] shadow-xs'
                        : 'text-[#233D2D] hover:bg-[#143320]/8 hover:text-[#143320]'
                    }`}
                  >
                    {link.name}
                  </a>
                )
              })}
            </nav>

            {/* Right Actions: Location, Account, Cart */}
            <div className="hidden md:flex items-center gap-2.5">
              {/* Location Pill */}
              <button
                type="button"
                onClick={handleGetLocation}
                title="Detect current location"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#143320]/15 hover:border-[#C88D28] rounded-full text-xs font-semibold text-[#143320] cursor-pointer transition-colors shadow-2xs"
              >
                {isLocating ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#C88D28] animate-spin shrink-0" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-[#C88D28] shrink-0" />
                )}
                <span className="max-w-[105px] truncate">{currentLocation}</span>
              </button>

              {/* Account */}
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Account profile"
                className="w-10 h-10 rounded-full bg-white border border-[#143320]/15 hover:border-[#143320] text-[#143320] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
              >
                <User className="w-4.5 h-4.5" strokeWidth={1.9} />
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Open cart"
                className="relative w-10 h-10 rounded-full bg-[#143320] hover:bg-[#1E472D] text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ShoppingCart className="w-4.5 h-4.5" strokeWidth={1.9} />
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#E3AE3D] text-[#143320] text-[10px] font-extrabold flex items-center justify-center border-2 border-[#FAF7F0]">
                  {cartCount}
                </span>
              </button>
            </div>

            {/* Mobile Controls */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Open cart"
                className="relative w-9 h-9 rounded-full bg-[#143320] text-white flex items-center justify-center cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-[#E3AE3D] text-[#143320] text-[9px] font-extrabold flex items-center justify-center border border-[#FAF7F0]">
                  {cartCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
                className="w-9 h-9 rounded-full bg-white border border-[#143320]/15 text-[#143320] flex items-center justify-center cursor-pointer"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF7F0] border-t border-[#143320]/10 px-4 py-4 space-y-3 shadow-lg">
            <nav className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => {
                const isActive = activeTab === link.name
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold text-center transition-colors ${
                      isActive
                        ? 'bg-[#143320] text-white'
                        : 'bg-white text-[#143320] border border-[#143320]/10'
                    }`}
                  >
                    {link.name}
                  </a>
                )
              })}
            </nav>

            <div className="flex items-center gap-2 pt-2 border-t border-[#143320]/10">
              <button
                type="button"
                onClick={handleGetLocation}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-white border border-[#143320]/15 rounded-xl text-xs font-semibold text-[#143320]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C88D28]" />
                <span className="truncate">{currentLocation}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  onOpenProfile()
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#143320] text-white rounded-xl text-xs font-semibold"
              >
                <User className="w-3.5 h-3.5" />
                Account
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar
