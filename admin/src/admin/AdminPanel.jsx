import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users as UsersIcon,
  Store,
  FileCheck,
  Package,
  CheckSquare,
  ShoppingBag,
  RotateCcw,
  CreditCard,
  Percent,
  Landmark,
  List,
  Tag,
  BarChart2,
  HelpCircle,
  Settings as SettingsIcon,
  Search,
  Bell,
  HelpCircle as HelpIcon,
  LogOut,
  Droplet,
  MapPin,
  Menu,
  ChevronLeft,
  X
} from 'lucide-react'

// Import subpages
import Dashboard from './Dashboard'
import Orders from './Orders'
import { getAdminStats, getNotificationsApi } from '../ApiServices/adminService'
import Shops from './Shops'
import Products from './Products'
import Users from './Users'
import Settings from './Settings'
import ProductApproval from './ProductApproval'
import VendorVerification from './VendorVerification'
import CityManagement from './CityManagement'
import Support from './Support'
import NotificationsPanel from './NotificationsPanel'
import Payments from './Payments'
import RightSidebarNews from './RightSidebarNews'
import { Megaphone } from 'lucide-react'


function AdminPanel() {
  const { tab } = useParams()
  const navigate = useNavigate()
  
  const activeTab = tab || 'dashboard'
  const adminData = JSON.parse(localStorage.getItem('adminData') || '{}')
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024
    }
    return true
  })
  const [salesRange, setSalesRange] = useState('this_week')
  const [loadingSales, setLoadingSales] = useState(false)
  const [unreadNotifCount, setUnreadNotifCount] = useState(0)
  
  const [stats, setStats] = useState({
    customers: 0,
    vendors: 0,
    vendorVerification: 0,
    products: 0,
    productApproval: 0,
    orders: 0,
    returns: 0
  })

  // Poll and fetch live unread notification count
  useEffect(() => {
    const fetchUnread = () => {
      getNotificationsApi()
        .then(res => {
          if (res?.success && typeof res.unreadCount === 'number') {
            setUnreadNotifCount(res.unreadCount)
          }
        })
        .catch(err => console.error('Failed to load live notification count:', err))
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 20000)
    return () => clearInterval(interval)
  }, [])

  const fetchStats = (range = salesRange) => {
    setLoadingSales(true)
    getAdminStats(range)
      .then(res => {
        if (res?.success && res?.stats) {
          setStats(res.stats)
        }
      })
      .catch(err => console.error('Failed to load admin stats:', err))
      .finally(() => setLoadingSales(false))
  }

  useEffect(() => {
    fetchStats(salesRange)
  }, [activeTab, salesRange])

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminData')
    navigate('/admin/login', { replace: true })
  }

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'Products', icon: Package, badge: stats.products > 0 ? String(stats.products) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'orders', name: 'Orders', icon: ShoppingBag, badge: stats.orders > 0 ? String(stats.orders) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'users', name: 'Customers', icon: UsersIcon, badge: stats.customers > 0 ? String(stats.customers) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'shops', name: 'Vendors', icon: Store, badge: stats.vendors > 0 ? String(stats.vendors) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'right-sidebar-news', name: 'Right Sidebar News', icon: Megaphone, badge: 'New', badgeColor: 'bg-amber-400 text-amber-950 font-black' },
    { id: 'cities', name: 'Manage Cities', icon: MapPin },
    { id: 'verification', name: 'Vendor Verification', icon: FileCheck, badge: stats.vendorVerification > 0 ? String(stats.vendorVerification) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'approval', name: 'Product Approval', icon: CheckSquare, badge: stats.productApproval > 0 ? String(stats.productApproval) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'returns', name: 'Returns & Refunds', icon: RotateCcw, badge: stats.returns > 0 ? String(stats.returns) : undefined, badgeColor: 'bg-[#14532D] text-white' },
    { id: 'payments', name: 'Payments', icon: CreditCard },
    { id: 'support', name: 'Help & Support', icon: HelpCircle },
    { id: 'settings', name: 'Settings', icon: SettingsIcon },
  ]

  return (
    <div className="h-screen overflow-hidden bg-[#F4F7F5] text-slate-800 font-sans flex w-full relative">

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`bg-white flex flex-col shrink-0 transition-all duration-300 ease-in-out z-40 text-slate-700 fixed inset-y-0 left-0 lg:sticky lg:top-0 h-screen border-r border-emerald-100/90 select-none ${
          sidebarOpen
            ? 'translate-x-0 w-[260px] min-w-[260px]'
            : '-translate-x-full lg:translate-x-0 w-[260px] lg:w-[74px] lg:min-w-[74px]'
        }`}
      >
        {/* Brand logo header */}
        <div className={`h-16 flex items-center border-b border-emerald-100/70 shrink-0 transition-all duration-300 ${
          sidebarOpen ? 'justify-between px-5' : 'justify-center px-2'
        }`}>
          <div 
            onClick={() => !sidebarOpen && setSidebarOpen(true)}
            className={`flex items-center gap-3 min-w-0 ${!sidebarOpen ? 'cursor-pointer hover:opacity-90' : ''}`}
            title={!sidebarOpen ? "Click to expand sidebar" : undefined}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#14532D] to-[#22C55E] flex items-center justify-center text-white shadow-sm shadow-emerald-600/20 shrink-0">
              <Droplet className="w-5 h-5 fill-white" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0 overflow-hidden whitespace-nowrap">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                  Health<span className="text-[#16A34A]">Oil</span>
                </h1>
                <span className="text-[10px] text-emerald-700 font-semibold tracking-wide block">Admin Dashboard</span>
              </div>
            )}
          </div>

          {sidebarOpen && (
            <button 
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer shrink-0 ml-1"
              title="Collapse to icons"
              aria-label="Collapse to icons"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className={`flex-1 overflow-y-auto py-4 custom-scrollbar transition-all duration-300 ${
          sidebarOpen ? 'px-3 space-y-1' : 'px-2 space-y-2'
        }`}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  navigate(`/admin/${item.id}`)
                  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                    setSidebarOpen(false)
                  }
                }}
                title={!sidebarOpen ? item.name : undefined}
                className={`transition-all duration-200 cursor-pointer relative group flex items-center ${
                  sidebarOpen 
                    ? `w-full gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold ${
                        isActive 
                          ? 'bg-[#14532D] text-white shadow-md shadow-emerald-900/15 font-bold' 
                          : 'text-slate-600 hover:bg-emerald-50/70 hover:text-[#14532D]'
                      }`
                    : `w-11 h-11 mx-auto justify-center rounded-xl ${
                        isActive 
                          ? 'bg-[#14532D] text-white shadow-md shadow-emerald-900/15' 
                          : 'text-slate-500 hover:bg-emerald-50/70 hover:text-[#14532D]'
                      }`
                }`}
              >
                <item.icon 
                  className={`shrink-0 transition-transform duration-200 ${
                    sidebarOpen 
                      ? `w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#14532D]'}` 
                      : `w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#14532D] group-hover:scale-110'}`
                  }`} 
                />

                {sidebarOpen && (
                  <>
                    <span className="flex-1 text-left truncate">{item.name}</span>
                    {item.badge && (
                      <span className={`min-w-[22px] h-[22px] flex items-center justify-center px-1.5 rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-white/20 text-white' : (item.badgeColor || 'bg-[#14532D] text-white')
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}

                {/* Collapsed mini indicator dot / badge */}
                {!sidebarOpen && item.badge && (
                  <span className={`absolute -top-1 -right-1 flex items-center justify-center rounded-full border-2 border-white ${
                    item.badge === 'New' 
                      ? 'w-2.5 h-2.5 bg-emerald-500' 
                      : 'min-w-[18px] h-[18px] px-1 text-[9px] font-bold bg-[#14532D] text-white'
                  }`}>
                    {item.badge === 'New' ? null : item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer Area (Logout) */}
        <div className={`border-t border-emerald-100/70 relative shrink-0 transition-all duration-300 ${
          sidebarOpen ? 'p-4' : 'p-2 flex justify-center'
        }`}>
          <button 
            onClick={handleLogout}
            title={!sidebarOpen ? "Logout" : undefined}
            className={`transition-all duration-200 cursor-pointer relative z-10 flex items-center text-slate-600 hover:bg-rose-50 hover:text-rose-600 ${
              sidebarOpen 
                ? 'w-full gap-3 px-4 py-2.5 rounded-xl text-[13px] font-semibold' 
                : 'w-11 h-11 mx-auto justify-center rounded-xl'
            }`}
          >
            <LogOut className={`shrink-0 ${sidebarOpen ? 'w-4 h-4' : 'w-5 h-5'}`} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* Top Navbar */}
        <header className="h-16 border-b border-emerald-100/80 px-4 sm:px-8 flex items-center justify-between bg-white/95 backdrop-blur-sm sticky top-0 z-40 shrink-0">
          
          {/* Menu Toggle Button */}
          <div className="flex items-center mr-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-600 hover:text-[#14532D] rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer flex items-center justify-center"
              title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              aria-label={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-2xl mr-4 sm:mx-8">
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-full focus-within:bg-white focus-within:border-[#166534] focus-within:ring-2 focus-within:ring-emerald-100 transition-all duration-200">
              <Search className="w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search orders, customers, vendors, products..." 
                className="bg-transparent text-xs outline-none w-full text-slate-700 placeholder-slate-400"
              />
              <span className="hidden sm:inline text-[10px] font-bold text-slate-400 border border-slate-200 rounded px-1.5 py-0.5 bg-white">⌘ K</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3 sm:gap-5 relative">
            
            {/* Bell Icon & Notification Panel */}
            <div className="relative">
              <button 
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative text-slate-500 hover:text-[#14532D] p-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-[10px] font-bold text-white flex items-center justify-center border border-white">
                    {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                  </span>
                )}
              </button>

              <NotificationsPanel 
                isOpen={notifOpen} 
                onClose={() => setNotifOpen(false)} 
                onNavigate={(path) => navigate(path)}
                onUnreadCountChange={setUnreadNotifCount}
              />
            </div>

            {/* Help / Question Icon */}
            <button 
              onClick={() => navigate('/admin/support')}
              className="text-slate-500 hover:text-[#14532D] p-2 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer"
              title="Help & Support"
            >
              <HelpIcon className="w-5 h-5" />
            </button>

            {/* User Profile Menu */}
            <div className="relative border-l border-slate-200 pl-3 sm:pl-5 flex items-center gap-3 cursor-pointer" onClick={() => setProfileOpen(!profileOpen)}>
              <div className="w-9 h-9 rounded-full bg-[#14532D] text-white font-bold text-xs flex items-center justify-center shadow-sm">
                {(adminData.name || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:block text-left">
                <h4 className="text-sm font-bold text-gray-800 leading-none mb-1">
                  {adminData.name || 'Admin Super'}
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span className="text-[10px] text-gray-500 font-medium">Super Administrator</span>
                </div>
              </div>

              {profileOpen && (
                <div className="absolute right-0 top-12 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50">
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 p-4 sm:p-8">
          {activeTab === 'dashboard' && (
            <Dashboard 
              stats={stats} 
              salesRange={salesRange} 
              setSalesRange={setSalesRange} 
              loadingSales={loadingSales} 
              refreshStats={fetchStats}
            />
          )}
          {activeTab === 'orders' && <Orders />}
          {activeTab === 'returns' && <Orders initialStatusFilter="Return Requested" />}
          {activeTab === 'shops' && <Shops />}
          {activeTab === 'verification' && <VendorVerification refreshStats={fetchStats} />}
          {activeTab === 'cities' && <CityManagement />}
          {activeTab === 'products' && <Products refreshStats={fetchStats} />}
          {activeTab === 'approval' && <ProductApproval refreshStats={fetchStats} />}
          {activeTab === 'users' && <Users />}
          {activeTab === 'right-sidebar-news' && <RightSidebarNews />}
          {activeTab === 'payments' && <Payments />}
          {activeTab === 'support' && <Support />}
          {activeTab === 'settings' && <Settings />}
          {/* Fallback for non-existing tabs */}
          {!['dashboard', 'orders', 'returns', 'shops', 'verification', 'cities', 'products', 'approval', 'users', 'right-sidebar-news', 'payments', 'support', 'settings'].includes(activeTab) && (
            <Dashboard 
              stats={stats} 
              salesRange={salesRange} 
              setSalesRange={setSalesRange} 
              loadingSales={loadingSales} 
              refreshStats={fetchStats}
            />
          )}

        </div>
      </main>

    </div>
  )
}

export default AdminPanel
