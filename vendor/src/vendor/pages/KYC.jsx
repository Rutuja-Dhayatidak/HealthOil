import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ShieldAlert, Hourglass, CheckCircle2, ArrowRight, RefreshCw, Loader2 } from 'lucide-react'
import { getVendorRegistrationDetails } from '../../ApiServices/vendorAuthService'
import toast from 'react-hot-toast'

export default function KYC() {
  const navigate = useNavigate()
  const location = useLocation()
  const [vendor, setVendor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const hasToken = Boolean(localStorage.getItem('vendorToken'))

  const fetchKycStatus = useCallback(async (isManual = false) => {
    if (!localStorage.getItem('vendorToken')) {
      setLoading(false)
      return
    }
    try {
      if (isManual) setRefreshing(true)
      const res = await getVendorRegistrationDetails()
      if (res?.success && res.vendor) {
        setVendor(res.vendor)
        try {
          const existingStr = localStorage.getItem('vendorData')
          const existing = existingStr ? JSON.parse(existingStr) : {}
          localStorage.setItem('vendorData', JSON.stringify({
            ...existing,
            id: res.vendor._id || existing.id,
            fullName: res.vendor.fullName || existing.fullName,
            email: res.vendor.email || existing.email,
            onboardingStatus: res.vendor.onboardingStatus,
            vendorStatus: res.vendor.vendorStatus
          }))
        } catch (_) {}
        if (isManual) {
          toast.success('Verification status refreshed')
        }
      }
    } catch (err) {
      if (isManual) {
        toast.error(err?.message || 'Failed to refresh KYC status')
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchKycStatus(false)
  }, [fetchKycStatus])

  const onboardingStatus = vendor?.onboardingStatus || (
    location.state?.status === 'Approved' ? 'APPROVED'
      : location.state?.status === 'Rejected' ? 'REJECTED'
      : 'UNDER_REVIEW'
  )

  const statusLabel =
    onboardingStatus === 'APPROVED' ? 'Approved'
      : onboardingStatus === 'REJECTED' ? 'Rejected'
      : 'Under Verification'

  const formatDate = (dt) => {
    if (!dt) return null
    try {
      return new Date(dt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    } catch {
      return null
    }
  }

  const hasBusiness = Boolean(vendor?.business?.storeName)
  const docCount = vendor?.documents?.length || 0
  const hasBank = Boolean(vendor?.bank?.accountNumber || vendor?.bank?.accountNumberLast4)
  const isSubmitted = onboardingStatus === 'UNDER_REVIEW' || onboardingStatus === 'APPROVED' || onboardingStatus === 'REJECTED'

  const steps = [
    {
      name: 'Business Profile',
      label: hasBusiness ? 'Completed' : (isSubmitted ? 'Submitted' : 'Pending'),
      done: hasBusiness || isSubmitted
    },
    {
      name: 'Documents Uploaded',
      label: docCount > 0 ? `${docCount} File${docCount > 1 ? 's' : ''}` : (isSubmitted ? 'Submitted' : 'Pending'),
      done: docCount > 0 || isSubmitted
    },
    {
      name: 'Bank Payout Details',
      label: hasBank ? 'Completed' : (isSubmitted ? 'Submitted' : 'Pending'),
      done: hasBank || isSubmitted
    },
    {
      name: 'Admin Activation',
      label: onboardingStatus === 'APPROVED'
        ? (formatDate(vendor?.approvedAt) || 'Approved')
        : onboardingStatus === 'REJECTED'
          ? 'Rejected'
          : onboardingStatus === 'UNDER_REVIEW'
            ? 'Under Review'
            : 'Pending',
      done: onboardingStatus === 'APPROVED',
      rejected: onboardingStatus === 'REJECTED'
    }
  ]

  return (
    <div className="min-h-screen bg-[#F8F2E7] flex flex-col justify-center items-center p-6 text-[#15251F]">
      <div className="max-w-md w-full bg-white border border-[#D4AF37]/25 rounded-3xl p-8 shadow-xl text-left">
        
        <div className="flex items-start justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-serif font-bold text-[#002F24] mb-1">KYC Verification</h2>
            <p className="text-xs text-gray-500">Track your live vendor credentials audit status.</p>
          </div>
          {hasToken && (
            <button
              type="button"
              onClick={() => fetchKycStatus(true)}
              disabled={refreshing || loading}
              title="Refresh verification status"
              className="p-2 rounded-xl border border-[#D4AF37]/25 text-[#002F24] hover:bg-[#FAF4E8] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-500">
            <Loader2 className="w-7 h-7 animate-spin text-[#D4AF37]" />
            <p className="text-xs font-medium">Checking verification status...</p>
          </div>
        ) : (
          <>
            {/* Current status banner */}
            <div className="flex items-center gap-3 bg-[#FAF4E8] border border-[#D4AF37]/20 p-4 rounded-2xl mb-6">
              {statusLabel === 'Under Verification' && (
                <>
                  <Hourglass className="w-6 h-6 text-amber-500 animate-spin shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-600 uppercase">Under Verification</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {vendor?.submittedAt
                        ? `Submitted on ${formatDate(vendor.submittedAt)}. Admin is auditing your documents.`
                        : 'Admin is auditing your FSSAI and business licences.'}
                    </p>
                  </div>
                </>
              )}

              {statusLabel === 'Approved' && (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-600 uppercase">KYC Approved</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Your store has been approved for listing products and fulfilling orders.</p>
                  </div>
                </>
              )}

              {statusLabel === 'Rejected' && (
                <>
                  <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-rose-600 uppercase">KYC Rejected</h4>
                    <p className="text-[11px] text-gray-600 mt-0.5">
                      {vendor?.rejectionReason || 'Document verification failed. Please contact support or update your registration details.'}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Verification audit list */}
            <div className="space-y-3 mb-8">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Verification Steps</h4>
              {steps.map((step, idx) => (
                <div key={idx} className="flex justify-between items-center bg-[#F8F2E7]/25 border border-gray-150/40 p-3.5 rounded-xl text-xs">
                  <span className="font-bold text-gray-700">{step.name}</span>
                  <span className={`text-[10px] font-bold ${
                    step.rejected ? 'text-rose-600' : step.done ? 'text-emerald-600' : 'text-amber-500'
                  }`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>

            {statusLabel === 'Approved' ? (
              <button 
                onClick={() => navigate('/vendor/dashboard')}
                className="w-full py-3 bg-[#002F24] hover:bg-[#014D3A] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-[#002F24]/10"
              >
                Go to Shop Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                onClick={() => navigate('/vendor/login')}
                className="w-full py-3 border border-[#002F24] text-[#002F24] rounded-xl text-xs font-bold hover:bg-[#F8F2E7]/50 cursor-pointer text-center"
              >
                Return to Login
              </button>
            )}
          </>
        )}

      </div>
    </div>
  )
}
