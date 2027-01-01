import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import logo from '../assets/download.png'
import api from '../ApiServices/axiosConfig'

function Footer() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [subscribing, setSubscribing] = useState(false)
  const [subscribeMsg, setSubscribeMsg] = useState('')
  const [subscribeError, setSubscribeError] = useState('')

  const goTo = (path, sectionId) => {
    if (sectionId) {
      if (location.pathname !== '/') {
        navigate('/')
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
        }, 120)
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
      }
      return
    }
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isLoggedIn = Boolean(localStorage.getItem('token'))

  const goProtected = (path) => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { redirectTo: path } })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    goTo(path)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('pendingBuyNowItem')
    navigate('/login')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubscribe = async (e) => {
    e.preventDefault()
    setSubscribeMsg('')
    setSubscribeError('')
    const cleanEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSubscribeError('Please enter a valid email address.')
      return
    }

    setSubscribing(true)
    try {
      const res = await api.post('/public/newsletter/subscribe', { email: cleanEmail, source: 'footer' })
      if (res?.success) {
        setSubscribed(true)
        setSubscribeMsg(res.message || 'Subscribed successfully!')
        setEmail('')
      } else {
        setSubscribeError(res?.message || 'Could not subscribe right now.')
      }
    } catch (err) {
      setSubscribeError(err?.message || 'Failed to subscribe. Please try again.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="bg-[#143320] text-[#FAF7F0] border-t border-[#D49B35]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 text-left">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <img src={logo} alt="HealthOil" className="h-11 w-auto object-contain brightness-110" />
              <div>
                <span className="font-serif text-2xl font-bold text-white block leading-none">
                  Health<span className="text-[#E3AE3D]">Oil</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#A8C2B1]">
                  Pure Goodness. Better Life.
                </span>
              </div>
            </div>
            <p className="text-xs text-[#C7D8CD] leading-relaxed max-w-xs">
              Pure, natural, wood-pressed and cold-pressed cooking oils from trusted local shops within 15 KM, delivered fresh to your kitchen.
            </p>
            <div className="flex gap-2.5 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white text-[#143320] hover:bg-[#E3AE3D] flex items-center justify-center transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-white text-[#143320] hover:bg-[#E3AE3D] flex items-center justify-center transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://wa.me/911234567890"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="w-8 h-8 rounded-full bg-white text-[#143320] hover:bg-[#E3AE3D] flex items-center justify-center transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.324 5.328 0 11.859 0c3.166.001 6.141 1.233 8.377 3.469 2.235 2.237 3.465 5.214 3.464 8.384-.003 6.525-5.329 11.849-11.86 11.849-2.006 0-3.978-.512-5.713-1.486L0 24zm6.59-4.846c1.6.95 3.197 1.451 4.793 1.452 5.275 0 9.57-4.29 9.573-9.563a9.5 9.5 0 0 0-2.778-6.762A9.444 9.444 0 0 0 11.86 1.547C6.59 1.547 2.296 5.84 2.293 11.115c-.001 1.705.452 3.364 1.31 4.814L2.68 20.315l4.132-1.084z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full bg-white text-[#143320] hover:bg-[#E3AE3D] flex items-center justify-center transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.52 3.545 12 3.545 12 3.545s-7.52 0-9.388.51a3.002 3.002 0 0 0-2.11 2.108C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.108c1.868.51 9.388.51 9.388.51s7.52 0 9.388-.51a3.002 3.002 0 0 0 2.11-2.108c.502-1.87.502-5.837.502-5.837s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-bold text-[#E3AE3D] tracking-widest uppercase mb-3.5">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-[#C7D8CD]">
              <li><button type="button" onClick={() => goTo('/', 'home')} className="hover:text-white cursor-pointer">Home</button></li>
              <li><button type="button" onClick={() => goTo('/about')} className="hover:text-white cursor-pointer">About Us</button></li>
              <li><button type="button" onClick={() => goTo('/products')} className="hover:text-white cursor-pointer">Shop Oils</button></li>
              <li><button type="button" onClick={() => goTo('/offers')} className="hover:text-white cursor-pointer">Offers &amp; Deals</button></li>
              <li><button type="button" onClick={() => goTo('/contact')} className="hover:text-white cursor-pointer">Contact Us</button></li>
            </ul>
          </div>

          {/* Policies & Support */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-bold text-[#E3AE3D] tracking-widest uppercase mb-3.5">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs text-[#C7D8CD]">
              <li><button type="button" onClick={() => goTo('/delivery-info')} className="hover:text-white cursor-pointer">Shipping Policy</button></li>
              <li><button type="button" onClick={() => goTo('/returns')} className="hover:text-white cursor-pointer">Return Policy</button></li>
              <li><button type="button" onClick={() => goTo('/faqs')} className="hover:text-white cursor-pointer">FAQs</button></li>
              <li><button type="button" onClick={() => goTo('/terms')} className="hover:text-white cursor-pointer">Terms &amp; Conditions</button></li>
              <li><button type="button" onClick={() => goTo('/privacy')} className="hover:text-white cursor-pointer">Privacy Policy</button></li>
            </ul>
          </div>

          {/* My Account & Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-[11px] font-bold text-[#E3AE3D] tracking-widest uppercase">
              Stay Updated
            </h4>
            <p className="text-xs text-[#C7D8CD]">
              Subscribe for seasonal cold-pressed batches, offers, and healthy recipes.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="flex items-center bg-[#0D2316] border border-white/15 focus-within:border-[#E3AE3D]/60 rounded-full p-1 transition-colors">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (subscribeError) setSubscribeError('')
                  if (subscribed) setSubscribed(false)
                }}
                placeholder="Enter your email"
                className="bg-transparent text-xs text-white placeholder-[#8AA695] px-3.5 py-2 outline-none flex-1 min-w-0"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="bg-[#E3AE3D] hover:bg-[#D49B35] text-[#143320] font-bold text-xs px-4 py-2 rounded-full transition-colors cursor-pointer shrink-0 disabled:opacity-60"
              >
                {subscribing ? 'Saving...' : subscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </form>
            {subscribeMsg && (
              <p className="text-[11px] font-semibold text-emerald-300">{subscribeMsg}</p>
            )}
            {subscribeError && (
              <p className="text-[11px] font-semibold text-rose-300">{subscribeError}</p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#A8C2B1] pt-1">
              <button type="button" onClick={() => goProtected('/profile?tab=orders')} className="hover:text-white cursor-pointer">My Orders</button>
              <button type="button" onClick={() => goProtected('/profile')} className="hover:text-white cursor-pointer">Profile</button>
              {isLoggedIn ? (
                <button type="button" onClick={handleLogout} className="hover:text-white cursor-pointer">Logout</button>
              ) : (
                <button type="button" onClick={() => goTo('/login')} className="hover:text-white cursor-pointer">Login</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#0D2316] border-t border-white/10 py-3.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#A8C2B1]">
          <p>© {new Date().getFullYear()} HealthOil. All rights reserved.</p>
          <p>Delivering within 15 KM from verified local shops • 100% Secure Razorpay Payments</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
