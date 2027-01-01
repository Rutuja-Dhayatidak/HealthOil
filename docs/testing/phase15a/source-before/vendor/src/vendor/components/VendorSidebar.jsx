import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getVendorOrders } from '../../ApiServices/vendorAuthService'
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  RefreshCcw, 
  CreditCard,
  PieChart,
  Tag,
  Megaphone,
  Star,
  Store, 
  FileText,
  Bell,
  HelpCircle, 
  Headset,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Droplet,
  UserCheck
} from 'lucide-react'

function VendorSidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('vendorSidebarCollapsed') === 'true'
  })
  const [counts, setCounts] = useState({ orders: 0, returns: 0 })

  useEffect(() => {
    localStorage.setItem('vendorSidebarCollapsed', isCollapsed)
  }, [isCollapsed])

  useEffect(() => {
    let active = true
    const loadCounts = async () => {
      if (!localStorage.getItem('vendorToken')) return
      try {
        const res = await getVendorOrders()
        if (!active || !res?.success || !Array.isArray(res.orders)) return
        const pendingOrders = res.orders.filter(o => o.status === 'New' || o.status === 'Pending').length
        const returnOrders = res.orders.filter(o => o.status === 'Return Requested' || o.status === 'Returned').length
        setCounts({ orders: pendingOrders, returns: returnOrders })
      } catch (_) {}
    }
    loadCounts()
    return () => { active = false }
  }, [location.pathname])

  const menuSections = [
    {
      items: [
        { name: 'Dashboard', path: '/vendor/dashboard', icon: LayoutDashboard },
      ]
    },
    {
      title: 'CATALOG',
      items: [
        { name: 'Products', path: '/vendor/products', icon: Package },
      ]
    },
    {
      title: 'ORDERS',
      items: [
        { name: 'Orders', path: '/vendor/orders', icon: ShoppingBag, badge: counts.orders > 0 ? String(counts.orders) : undefined },
        { name: 'Inventory', path: '/vendor/inventory', icon: Package },
        { name: 'Returns & Refunds', path: '/vendor/returns', icon: RefreshCcw, badge: counts.returns > 0 ? String(counts.returns) : undefined },
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { name: 'Analytics', path: '/vendor/reports', icon: PieChart },
      ]
    },
    {
      title: 'MARKETING',
      items: [
        { name: 'Offers & Promotions', path: '/vendor/offers', icon: Tag },
        { name: 'Reviews', path: '/vendor/reviews', icon: Star },
      ]
    },
    {
      title: 'STORE',
      items: [
        { name: 'Store Profile', path: '/vendor/shop', icon: Store },
        { name: 'Documents & Verification', path: '/vendor/kyc', icon: FileText },
      ]
    },
    {
      title: 'SUPPORT',
      items: [
        { name: 'Notifications', path: '/vendor/notifications', icon: Bell },
        { name: 'Help & Support', path: '/vendor/support', icon: HelpCircle },
      ]
    },
  ]

  const handleLogout = () => {
    localStorage.removeItem('vendorToken')
    navigate('/vendor/login')
  }

  return (
    <aside 
      className="h-full bg-white border-r border-slate-200/80 flex flex-col shrink-0 transition-all duration-300 relative text-slate-700"
      style={{ width: isCollapsed ? '72px' : '232px' }}
    >
      {/* Brand logo header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5B4CF5] to-[#6366F1] flex items-center justify-center text-white shrink-0 shadow-sm shadow-indigo-500/25">
            <Droplet className="w-4.5 h-4.5 fill-white" />
          </div>
          {!isCollapsed && (
            <div className="text-left leading-tight">
              <h1 className="text-base font-bold tracking-tight text-slate-900">HealthOil</h1>
              <span className="text-[10px] text-indigo-600 font-semibold tracking-wide block">VendorHub</span>
            </div>
          )}
        </div>

        {/* Collapsible Trigger */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-5 z-50 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer text-slate-600 shadow-sm"
        >
          {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-3 space-y-4 overflow-y-auto scrollbar-none py-5">
        {menuSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {!isCollapsed && section.title && (
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-3">
                {section.title}
              </h3>
            )}
            {section.items.map((item, idx) => {
              const isActive = location.pathname.startsWith(item.path)
              return (
                <Link 
                  key={idx}
                  to={item.path}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    isActive 
                      ? 'bg-gradient-to-r from-[#5B4CF5] to-[#6366F1] text-white shadow-md shadow-indigo-500/20' 
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                  title={item.name}
                >
                  <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {!isCollapsed && <span className="truncate">{item.name}</span>}
                  {!isCollapsed && item.badge && (
                    <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer: Update Registration & Logout */}
      <div className="p-3 border-t border-slate-100 space-y-1">
        {/* Update Registration Details Button */}
        <Link
          to="/vendor/registration-details"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
            location.pathname === '/vendor/registration-details'
              ? 'bg-gradient-to-r from-[#5B4CF5] to-[#6366F1] text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
          }`}
          title="Update Registration Details"
        >
          <UserCheck className={`w-4 h-4 shrink-0 ${location.pathname === '/vendor/registration-details' ? 'text-white' : 'text-indigo-500'}`} />
          {!isCollapsed && <span className="truncate">Update Registration</span>}
        </Link>

        {/* Logout button */}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-all duration-150 cursor-pointer"
          title="Logout"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}

export default VendorSidebar
