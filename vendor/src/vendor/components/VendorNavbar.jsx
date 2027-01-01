import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Search, Bell, HelpCircle, User, LogOut, ShieldCheck } from 'lucide-react'
import { io } from 'socket.io-client'
import axios from 'axios'
import toast from 'react-hot-toast'
import { API_URL, API_ORIGIN } from '../../ApiServices/vendorAuthService'

function VendorNavbar({ onMenuToggle }) {
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationCount, setNotificationCount] = useState(0)
  const [vendorName, setVendorName] = useState('Vendor')
  const [storeName, setStoreName] = useState('Store')

  useEffect(() => {
    const token = localStorage.getItem('vendorToken')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        const vendorId = payload.id
        
        const socket = io(API_ORIGIN || undefined, { auth: { token } })
        socket.emit('joinVendorRoom', vendorId)
        
        // Fetch profile
        axios.get(`${API_URL}/vendors/shop/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
          if (res.data.success && res.data.data) {
            if (res.data.data.fullName) setVendorName(res.data.data.fullName);
            if (res.data.data.business?.storeName) setStoreName(res.data.data.business.storeName);
          }
        }).catch(err => console.error('Failed to fetch profile', err));
        
        // Fetch initial unread notification count
        axios.get(`${API_URL}/vendors/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
          if (res.data?.success && typeof res.data.unreadCount === 'number') {
            setNotificationCount(res.data.unreadCount);
          }
        }).catch(err => console.error('Failed to fetch notifications', err));

        socket.on('new-order', (data) => {
          setNotificationCount(prev => prev + 1)
          toast.success(data?.message || 'New order received!')
        })

        return () => socket.disconnect()
      } catch (err) {
        console.error('Socket setup error', err)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('vendorToken')
    navigate('/vendor/login')
  }

  return (
    <header className="h-16 border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between bg-white/95 backdrop-blur-sm sticky top-0 z-40">
      
      {/* Left side menu toggle */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onMenuToggle}
          className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Center Search bar */}
      <div className="hidden md:flex flex-1 max-w-md mx-4">
        <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2 w-full focus-within:bg-white focus-within:border-[#5B4CF5] focus-within:ring-2 focus-within:ring-indigo-100 transition-all duration-200">
          <Search className="w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search orders, products, analytics..." 
            className="bg-transparent text-xs outline-none w-full text-slate-700 placeholder-slate-400"
          />
        </div>
      </div>

      {/* Right side controls */}
      <div className="flex items-center justify-end gap-3 sm:gap-4">
        
        {/* Notification icon */}
        <button 
          className="relative text-gray-500 hover:text-gray-800 transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-gray-100"
          title="Notifications"
          onClick={() => {
            setNotificationCount(0)
            navigate('/vendor/notifications')
          }}
        >
          <Bell className="w-5 h-5" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center border border-white">
              {notificationCount}
            </span>
          )}
        </button>

        {/* Help icon */}
        <button 
          className="text-gray-500 hover:text-gray-800 transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-gray-100"
          title="Help & Support"
          onClick={() => navigate('/vendor/support')}
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Profile dropdown */}
        <div className="relative border-l border-slate-200 pl-4 flex items-center gap-3">
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="w-9 h-9 rounded-full bg-indigo-50 text-[#5B4CF5] font-bold text-xs flex items-center justify-center border border-indigo-100 cursor-pointer hover:bg-indigo-100 transition-colors shrink-0"
          >
            {vendorName.charAt(0).toUpperCase()}
          </button>
          
          <div className="hidden lg:block text-left cursor-pointer" onClick={() => setProfileOpen(!profileOpen)}>
            <h4 className="text-xs font-bold text-slate-800 leading-none">{vendorName}</h4>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-[10px] text-slate-500 truncate max-w-[110px]">{storeName}</span>
              <ShieldCheck className="w-3 h-3 text-[#5B4CF5]" />
              <span className="text-[9px] font-bold text-[#5B4CF5]">Verified</span>
            </div>
          </div>

          {profileOpen && (
            <div className="absolute right-0 top-12 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
              <button 
                onClick={() => { setProfileOpen(false); navigate('/vendor/settings'); }}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Settings
              </button>
              <button 
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 cursor-pointer border-t border-gray-100"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default VendorNavbar
