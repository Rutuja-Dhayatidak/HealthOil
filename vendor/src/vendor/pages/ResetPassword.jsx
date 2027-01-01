import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Lock, ArrowLeft, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { resetPassword } from '../../ApiServices/vendorAuthService'
import toast from 'react-hot-toast'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!token) {
      toast.error('Reset token is missing from the link')
      return
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const res = await resetPassword(token, newPassword)
      if (res?.success) {
        setSuccess(true)
        toast.success('Password updated successfully')
        setTimeout(() => navigate('/vendor/login'), 2000)
      }
    } catch (error) {
      toast.error(error?.message || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F2E7] flex flex-col justify-center items-center p-6 text-[#15251F]">
      <div className="max-w-md w-full bg-white border border-[#D4AF37]/25 rounded-3xl p-8 shadow-xl text-left">
        <Link to="/vendor/login" className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-[#002F24] font-bold mb-6">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Login
        </Link>

        <h2 className="text-lg font-serif font-bold text-[#002F24] mb-3">Set New Password</h2>
        <p className="text-xs text-gray-500 mb-6 leading-relaxed">
          Create a strong new password for your HealthOil Vendor account.
        </p>

        {!token ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-4 text-center font-semibold">
            Invalid or missing reset link. Please request a new password reset from{' '}
            <Link to="/vendor/forgot-password" className="underline font-bold">
              Forgot Password
            </Link>.
          </div>
        ) : success ? (
          <div className="bg-emerald-50 border border-[#16A34A]/25 text-[#16A34A] text-xs rounded-xl p-4 text-center font-semibold flex flex-col items-center gap-2">
            <CheckCircle2 className="w-6 h-6" />
            <span>Password reset successfully! Redirecting to login...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">New Password</label>
              <div className="flex items-center gap-2.5 bg-[#F8F2E7]/40 border border-[#D4AF37]/20 rounded-xl px-3.5 py-2.5 focus-within:border-[#002F24] transition-colors">
                <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="bg-transparent text-xs outline-none w-full text-[#15251F] placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Confirm Password</label>
              <div className="flex items-center gap-2.5 bg-[#F8F2E7]/40 border border-[#D4AF37]/20 rounded-xl px-3.5 py-2.5 focus-within:border-[#002F24] transition-colors">
                <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="bg-transparent text-xs outline-none w-full text-[#15251F] placeholder-gray-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#002F24] text-[#F8F2E7] hover:bg-[#014D3A] rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center cursor-pointer shadow-md shadow-[#002F24]/10 disabled:opacity-50"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
