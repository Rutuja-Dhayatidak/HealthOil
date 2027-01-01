import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, UserPlus, CheckCircle, Loader2 } from 'lucide-react'
import { userService } from '../ApiServices/userService'
import { normalizeRegistration, validateRegistration } from '../lib/registrationValidation'

export default function Register() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef([])
  const requestInFlight = useRef(false)

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [otpError, setOtpError] = useState('')

  const focusField = (field) => requestAnimationFrame(() => document.getElementById(`register-${field}`)?.focus())
  const validateDetails = () => {
    const errors = validateRegistration(formData)
    setFieldErrors(errors)
    if (Object.keys(errors).length) {
      focusField(Object.keys(errors)[0])
      return false
    }
    return true
  }
  const fieldProps = (name) => ({
    id: `register-${name}`,
    disabled: loading,
    'aria-invalid': Boolean(fieldErrors[name]),
    'aria-describedby': fieldErrors[name] ? `register-${name}-error` : undefined,
    onBlur: () => {
      const clean = normalizeRegistration(formData)
      setFormData(current => ({ ...current, [name]: clean[name] }))
      setFieldErrors(current => ({ ...current, [name]: validateRegistration(clean)[name] }))
    },
  })
  const inputClass = (name) => `w-full bg-[#FAF6EC] border outline-none focus:ring-1 focus:ring-[#E3AE3D] rounded-xl py-3 px-4 text-sm font-bold text-[#002F24] transition-all ${fieldErrors[name] ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#E3AE3D]'}`
  const fieldError = (name) => fieldErrors[name] && <p id={`register-${name}-error`} className="text-xs text-red-600 mt-1" aria-live="polite">{fieldErrors[name]}</p>

  const handleInputChange = (e) => {
    const { name, value } = e.target
    let sanitizedValue = value
    if (name === 'name') {
      sanitizedValue = value.replace(/[^\p{L}\p{M}\s.'-]/gu, '')
    } else if (name === 'email') {
      sanitizedValue = value.replace(/[\s<>]/g, '').toLowerCase()
    } else if (name === 'phone') {
      sanitizedValue = value.replace(/(?!^\+)[^\d]/g, '').slice(0, 16)
    }
    const next = { ...formData, [name]: sanitizedValue }
    setFormData(next)
    setError('')
    setFieldErrors(current => ({ ...current, [name]: validateRegistration(next)[name] }))
  }

  const handleContinue = async (e) => {
    e.preventDefault()
    if (requestInFlight.current) return
    setError('')
    if (!validateDetails()) return
    const normalized = normalizeRegistration(formData)
    requestInFlight.current = true
    setLoading(true)
    try {
      // API call to send OTP
      await userService.sendOtp({ email: normalized.email })
      setFormData(normalized)
      setOtp(['', '', '', '', '', ''])
      setOtpError('')
      setStep(2)
      requestAnimationFrame(() => inputRefs.current[0]?.focus())
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.')
    } finally {
      requestInFlight.current = false
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (requestInFlight.current) return
    if (!validateDetails()) { setStep(1); return }
    const otpCode = otp.join('')
    if (!/^\d{6}$/.test(otpCode)) {
      setOtpError('Please enter all 6 digits of the verification code.')
      inputRefs.current[otp.findIndex(value => !value)]?.focus()
      return
    }
    requestInFlight.current = true
    setLoading(true)
    setError('')
    try {
      const payload = { ...normalizeRegistration(formData), otp: otpCode }
      const response = await userService.registerUser(payload)
      
      // Store token (if applicable)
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
      
      // Navigate to profile on success
      window.location.href = '/profile';
    } catch (err) {
      setError(err.message || 'Registration failed. Please check the OTP and try again.')
    } finally {
      requestInFlight.current = false
      setLoading(false)
    }
  }

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) {
      setOtpError('The verification code can contain digits only.')
      return
    }
    setOtpError('')
    setError('')
    
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpPaste = (event) => {
    event.preventDefault()
    const code = event.clipboardData.getData('text').trim().replace(/\s/g, '')
    if (!/^\d{6}$/.test(code)) {
      setOtpError('Paste a 6-digit verification code.')
      return
    }
    setOtp(code.split(''))
    setOtpError('')
    setError('')
    inputRefs.current[5]?.focus()
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#15251F] font-sans flex flex-col items-center justify-center p-4">
      <button 
        onClick={() => {
          if (step === 2) { setStep(1); setError(''); setOtpError('') }
          else navigate('/')
        }}
        className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-[#002F24] transition-colors cursor-pointer group bg-transparent border-none"
        disabled={loading}
      >
        <ArrowLeft className="w-4 h-4 text-[#E3AE3D] group-hover:-translate-x-0.5 transition-transform" />
        {step === 2 ? 'Back to Details' : 'Back to Home'}
      </button>

      <div className="bg-white border border-[#E3AE3D]/15 rounded-2xl p-8 shadow-lg max-w-md w-full text-center">
        <div className="w-16 h-16 bg-[#FAF6EC] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          {step === 1 ? <UserPlus className="w-8 h-8 text-[#E3AE3D]" /> : <CheckCircle className="w-8 h-8 text-[#E3AE3D]" />}
        </div>
        <h2 className="text-2xl font-serif font-bold text-[#002F24] mb-2">
          {step === 1 ? 'Create Account' : 'Verify OTP'}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          {step === 1 
            ? 'Join HealthOil for premium organic oils delivered to you.' 
            : `Enter the 6-digit verification code sent to ${formData.email}.`}
        </p>

        {error && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-600 text-xs font-bold p-3 rounded-xl mb-6 text-left">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form className="space-y-4 text-left" onSubmit={handleContinue} noValidate>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider" htmlFor="register-name">Full Name</label>
              <input 
                type="text" 
                name="name"
                {...fieldProps('name')}
                maxLength={100} autoComplete="name"
                value={formData.name}
                onChange={handleInputChange}
                className={inputClass('name')} 
                placeholder="e.g. Aarav Sharma" 
                required 
              />
              {fieldError('name')}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider" htmlFor="register-email">Email Address</label>
              <input 
                type="email" 
                name="email"
                {...fieldProps('email')}
                maxLength={254} autoComplete="email"
                value={formData.email}
                onChange={handleInputChange}
                className={inputClass('email')} 
                placeholder="e.g. aarav@example.com" 
                required 
              />
              {fieldError('email')}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider" htmlFor="register-phone">Phone Number</label>
              <input 
                type="tel" 
                name="phone"
                {...fieldProps('phone')}
                autoComplete="tel"
                value={formData.phone}
                onChange={handleInputChange}
                className={inputClass('phone')} 
                placeholder="e.g. +91 98765 43210" 
                required 
              />
              {fieldError('phone')}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider" htmlFor="register-password">Password</label>
              <input 
                type="password" 
                name="password"
                {...fieldProps('password')}
                autoComplete="new-password" minLength={6}
                value={formData.password}
                onChange={handleInputChange}
                className={inputClass('password')} 
                placeholder="••••••••" 
                required 
              />
              {fieldError('password')}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-4 bg-[#002F24] hover:bg-[#014D3A] text-white text-sm font-bold rounded-xl transition-all shadow-md cursor-pointer border-none flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
            </button>
          </form>
        ) : (
          <form className="space-y-6" onSubmit={handleRegister} noValidate>
            <div className="flex justify-between gap-2 px-2" onPaste={handleOtpPaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  aria-label={`Verification code digit ${index + 1}`}
                  aria-invalid={Boolean(otpError)}
                  aria-describedby={otpError ? 'register-otp-error' : undefined}
                  disabled={loading}
                  maxLength={1}
                  value={digit}
                  ref={(el) => (inputRefs.current[index] = el)}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-14 bg-[#FAF6EC] border border-gray-200 outline-none focus:border-[#E3AE3D] focus:ring-1 focus:ring-[#E3AE3D] rounded-xl text-center text-xl font-bold text-[#002F24] transition-all"
                  required
                />
              ))}
            </div>
            {otpError && <p id="register-otp-error" role="alert" className="text-xs text-red-600 text-left">{otpError}</p>}
            
            <p className="text-xs text-gray-500 mt-4">
              Didn't receive the code? <button type="button" disabled={loading} onClick={handleContinue} className="text-[#E3AE3D] font-bold hover:underline bg-transparent border-none cursor-pointer disabled:opacity-50">Resend OTP</button>
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-[#002F24] hover:bg-[#014D3A] text-white text-sm font-bold rounded-xl transition-all shadow-md cursor-pointer border-none flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register'}
            </button>
          </form>
        )}

        {step === 1 && (
          <p className="mt-8 text-xs text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#002F24] hover:text-[#E3AE3D] transition-colors">
              Sign In here
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
