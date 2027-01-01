import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck, Truck, RotateCcw, HelpCircle, FileText, Lock,
  Mail, Phone, MapPin, ChevronDown, CheckCircle2, ArrowRight, Leaf
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import api from '../ApiServices/axiosConfig'
import { userService } from '../ApiServices/userService'

const PAGE_CONTENT = {
  about: {
    badge: 'Our Story & Mission',
    title: 'About HealthyFood.cafe',
    subtitle: 'Connecting households with trusted local cold-pressed and wood-pressed oil mills within 15 KM.',
    sections: [
      {
        heading: '100% Pure, Unadulterated Cooking Oils',
        body: 'HealthyFood.cafe was built to make pure, lab-tested, traditional cooking oils accessible directly from verified local oil shops and ghani mills near you.'
      },
      {
        heading: 'Supporting Local Oil Mills',
        body: 'Every vendor on our platform undergoes document verification and quality checks before listing products, ensuring you receive fresh batches with full transparency.'
      },
      {
        heading: 'Fast Hyperlocal Delivery',
        body: 'Because we source from verified shops within a 15 KM radius of your location, your oils arrive fresher, faster, and with minimal transit handling.'
      }
    ]
  },
  delivery: {
    badge: 'Hyperlocal Logistics',
    title: 'Delivery Information',
    subtitle: 'Fast, reliable doorstep delivery from local oil shops within 15 KM.',
    sections: [
      {
        heading: '15 KM Delivery Radius',
        body: 'Orders are fulfilled directly by your selected local shop within 15 KM. Use the Nearby Shops page to discover verified stores closest to your location.'
      },
      {
        heading: 'Delivery Charges & Timelines',
        body: 'A flat ₹40 delivery charge applies per order. Most hyperlocal orders are packed and delivered within 24–48 hours depending on shop dispatch hours.'
      },
      {
        heading: 'Live Order Tracking',
        body: 'Track every stage—Accepted, Packed, Shipped, and Delivered—directly from your Profile → Order History or Track Order tab.'
      }
    ]
  },
  returns: {
    badge: 'Customer Protection',
    title: 'Returns & Refunds',
    subtitle: 'Clear, hassle-free resolution if something goes wrong with your order.',
    sections: [
      {
        heading: 'Eligible Return Cases',
        body: 'You can request a return or replacement if a bottle arrives damaged, leaking, expired, or does not match the product/variant you ordered.'
      },
      {
        heading: 'Automatic Payment Reconciliation',
        body: 'If an online payment succeeds via Razorpay but stock runs out before order confirmation, our system automatically initiates a full refund to your original payment method.'
      },
      {
        heading: 'Refund Timelines',
        body: 'Approved refunds are processed back to your UPI, card, or bank account within 5–7 business days.'
      }
    ]
  },
  terms: {
    badge: 'Legal',
    title: 'Terms & Conditions',
    subtitle: 'Guidelines governing the use of HealthyFood.cafe marketplace and services.',
    sections: [
      {
        heading: 'Marketplace Role',
        body: 'HealthyFood.cafe connects customers with independent verified oil vendors. Product descriptions, stock availability, and pricing are maintained by verified vendors and validated at checkout.'
      },
      {
        heading: 'Orders & Payments',
        body: 'All online payments are processed securely through Razorpay. Order totals, taxes, delivery charges, and coupon discounts are verified server-side prior to order confirmation.'
      },
      {
        heading: 'Account Responsibility',
        body: 'Customers are responsible for maintaining accurate delivery addresses, contact numbers, and account credentials.'
      }
    ]
  },
  privacy: {
    badge: 'Data Protection',
    title: 'Privacy Policy',
    subtitle: 'How we collect, protect, and use your account, location, and order data.',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect your name, email, phone number, saved delivery addresses (including optional map coordinates), and order history solely to fulfill deliveries and provide support.'
      },
      {
        heading: 'Payment Security',
        body: 'Card, UPI, and banking credentials are handled directly by Razorpay with 256-bit encryption. We never store your raw card or UPI PIN details on our servers.'
      },
      {
        heading: 'Account Control',
        body: 'You can update your account details anytime from your Profile or permanently delete your account via your account settings.'
      }
    ]
  }
}

const FAQ_ITEMS = [
  {
    q: 'How do I find oil shops near me?',
    a: 'Click "Nearby Shop" in the top navigation bar or enter your location on the homepage to view verified oil shops within 15 KM.'
  },
  {
    q: 'Are all oils on HealthyFood.cafe verified and pure?',
    a: 'Yes. Vendors submit business and FSSAI/KYC documents for admin approval before their shop and products go live.'
  },
  {
    q: 'What is the difference between Buy Now and Add to Cart?',
    a: 'Add to Cart lets you combine multiple products before checking out, while Buy Now takes you straight to Express Checkout for a single item without clearing your existing cart.'
  },
  {
    q: 'Which payment methods are supported?',
    a: 'We support UPI, Credit/Debit Cards, Netbanking, and Wallets via Razorpay Secure Checkout.'
  },
  {
    q: 'What happens if my payment succeeds but an item goes out of stock?',
    a: 'Our server checks atomic inventory during verification and automatically initiates a Razorpay refund if stock is unavailable.'
  }
]

export default function InfoPage({
  pageKey = 'about',
  cartCount,
  onOpenCart,
  onOpenNearbyShops,
  onOpenProfile,
  userLocation
}) {
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState(0)
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [contactError, setContactError] = useState('')
  const [contactSent, setContactSent] = useState(false)
  const [sendingContact, setSendingContact] = useState(false)

  useEffect(() => {
    const loadSession = () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setLoggedInUser(null)
        return
      }
      userService.getUserProfile()
        .then((res) => {
          if (res?.success && res.user) {
            setLoggedInUser(res.user)
            setContactForm((prev) => ({
              ...prev,
              name: prev.name || res.user.name || '',
              email: prev.email || res.user.email || ''
            }))
          }
        })
        .catch(() => {
          setLoggedInUser(null)
        })
    }

    loadSession()
    window.addEventListener('auth-changed', loadSession)
    return () => window.removeEventListener('auth-changed', loadSession)
  }, [])

  const handleContactSubmit = async (e) => {
    e.preventDefault()
    setContactError('')
    const name = contactForm.name.trim()
    const email = contactForm.email.trim()
    const subject = contactForm.subject.trim()
    const message = contactForm.message.trim()
    if (name.length < 2) {
      setContactError('Please enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setContactError('Please enter a valid email address.')
      return
    }
    if (message.length < 10) {
      setContactError('Please enter a message (at least 10 characters).')
      return
    }

    setSendingContact(true)
    try {
      const res = await api.post('/public/contact', { name, email, subject, message })
      if (res?.success) {
        setContactSent(true)
        setContactForm({
          name: loggedInUser?.name || '',
          email: loggedInUser?.email || '',
          subject: '',
          message: ''
        })
      } else {
        setContactError(res?.message || 'Failed to send message.')
      }
    } catch (err) {
      setContactError(err?.message || 'Failed to send message. Please try again.')
    } finally {
      setSendingContact(false)
    }
  }

  const content = PAGE_CONTENT[pageKey] || {
    badge: pageKey === 'faqs' ? 'Help Center' : 'Get In Touch',
    title: pageKey === 'faqs' ? 'Frequently Asked Questions' : 'Contact Us',
    subtitle:
      pageKey === 'faqs'
        ? 'Quick answers about ordering, delivery, payments, and product purity.'
        : 'Have a question about an order, vendor, or bulk inquiry? Reach out to our team.'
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

      {/* Emerald Header */}
      <section className="bg-[#143320] text-white border-b border-[#C88D28]/30 py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C88D28]/15 border border-[#C88D28]/35 text-[#E3AE3D] text-[11px] font-bold uppercase tracking-widest mb-3">
            {content.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">{content.title}</h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-2xl">{content.subtitle}</p>
        </div>
      </section>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {pageKey === 'faqs' ? (
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-2xl overflow-hidden shadow-xs text-left"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-bold text-sm sm:text-base text-[#143320] flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-[#C88D28] shrink-0" />
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C88D28] shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-[#C88D28]/10">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : pageKey === 'contact' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left">
            <div className="md:col-span-5 space-y-4">
              <div className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-6 space-y-4">
                <h2 className="font-serif font-bold text-lg text-[#143320]">Support Channels</h2>
                <div className="flex items-start gap-3 text-xs text-gray-600">
                  <Phone className="w-4 h-4 text-[#C88D28] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-[#143320]">Customer Helpline</p>
                    <p>+91 12345 67890 (9 AM – 9 PM)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-xs text-gray-600">
                  <Mail className="w-4 h-4 text-[#C88D28] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-[#143320]">Email Support</p>
                    <p>support@healthyfood.cafe</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-xs text-gray-600">
                  <MapPin className="w-4 h-4 text-[#C88D28] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-[#143320]">Service Coverage</p>
                    <p>Verified local oil mills within 15 KM radius</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-serif font-bold text-lg text-[#143320]">Send Us a Message</h2>
                {loggedInUser && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Signed in as {loggedInUser.name}
                  </span>
                )}
              </div>
              {contactSent ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Thank you! Your message has been received and our team will respond shortly.</span>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                  {contactError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold">
                      {contactError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full bg-white border border-[#C88D28]/30 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#143320]"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full bg-white border border-[#C88D28]/30 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#143320]"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Subject (Optional)"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full bg-white border border-[#C88D28]/30 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#143320]"
                  />
                  <textarea
                    rows={4}
                    placeholder="How can we help you?"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full bg-white border border-[#C88D28]/30 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#143320] resize-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingContact}
                    className="px-6 py-3 bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] font-bold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {sendingContact ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5 text-left">
            {content.sections.map((sec, i) => (
              <div key={i} className="bg-[#fdfcf9] border border-[#C88D28]/25 rounded-3xl p-6 shadow-xs">
                <h2 className="font-serif font-bold text-lg text-[#143320] mb-2">{sec.heading}</h2>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="px-5 py-2.5 bg-[#143320] hover:bg-[#C88D28] text-[#FAF7F0] hover:text-[#143320] rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                Explore Products <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenNearbyShops}
                className="px-5 py-2.5 bg-white border border-[#143320] text-[#143320] hover:bg-[#FAF7F0] rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Find Nearby Shops
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
