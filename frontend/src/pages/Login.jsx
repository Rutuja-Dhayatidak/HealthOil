import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldAlert, Loader2 } from 'lucide-react'
import { userService } from '../ApiServices/userService'

export default function Login() {
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await userService.loginUser({ email, password })
      if (response.token) {
        localStorage.setItem('token', response.token)
        
        // Merge guest cart
        try {
          const guestCartStr = localStorage.getItem('guestCart');
          if (guestCartStr) {
            const guestItems = JSON.parse(guestCartStr);
            if (guestItems && guestItems.length > 0) {
              const { mergeCartAPI } = await import('../ApiServices/cartService');
              await mergeCartAPI(guestItems);
              localStorage.removeItem('guestCart'); // Clear guest cart after merge
            }
          }
        } catch (mergeErr) {
          console.error('Failed to merge cart', mergeErr);
        }
      }
      // Notify App.jsx to sync authenticated cart without reloading the page
      window.dispatchEvent(new Event('auth-changed'));

      let pendingCheckoutItem = location.state?.checkoutItem;
      if (!pendingCheckoutItem) {
        try {
          const stored = sessionStorage.getItem('healthoil_buy_now_item');
          if (stored) pendingCheckoutItem = JSON.parse(stored);
        } catch {
          // Ignore storage error
        }
      }

      if (pendingCheckoutItem) {
        navigate('/checkout', { replace: true, state: { item: pendingCheckoutItem } });
      } else if (location.state?.redirectTo) {
        navigate(location.state.redirectTo, { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#15251F] font-sans flex flex-col items-center justify-center p-4">
      <button 
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-[#002F24] transition-colors cursor-pointer group bg-transparent border-none"
      >
        <ArrowLeft className="w-4 h-4 text-[#E3AE3D] group-hover:-translate-x-0.5 transition-transform" />
        Back to Home
      </button>

      <div className="bg-white border border-[#E3AE3D]/15 rounded-2xl p-8 shadow-lg max-w-md w-full text-center">
        <div className="w-16 h-16 bg-[#FAF6EC] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <ShieldAlert className="w-8 h-8 text-[#E3AE3D]" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-[#002F24] mb-2">Welcome Back</h2>
        <p className="text-sm text-gray-500 mb-6">Please enter your details to sign in to HealthOil.</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-bold p-3 rounded-xl mb-6 text-left">
            {error}
          </div>
        )}

        <form className="space-y-5 text-left" onSubmit={handleLogin}>
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#FAF6EC] border border-gray-200 outline-none focus:border-[#E3AE3D] focus:ring-1 focus:ring-[#E3AE3D] rounded-xl py-3 px-4 text-sm font-bold text-[#002F24] transition-all" 
              placeholder="e.g. aarav@example.com" 
              required 
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">Password</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full bg-[#FAF6EC] border border-gray-200 outline-none focus:border-[#E3AE3D] focus:ring-1 focus:ring-[#E3AE3D] rounded-xl py-3 px-4 text-sm font-bold text-[#002F24] transition-all" 
              placeholder="••••••••" 
              required 
            />
          </div>
          
          <div className="flex justify-between items-center mt-2 mb-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#002F24] focus:ring-[#002F24]" />
              <span className="text-xs text-gray-500">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-xs font-bold text-[#E3AE3D] hover:underline">Forgot Password?</Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#002F24] hover:bg-[#014D3A] text-white text-sm font-bold rounded-xl transition-all shadow-md cursor-pointer border-none flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </button>
        </form>

        <p className="mt-8 text-xs text-gray-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-[#002F24] hover:text-[#E3AE3D] transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
