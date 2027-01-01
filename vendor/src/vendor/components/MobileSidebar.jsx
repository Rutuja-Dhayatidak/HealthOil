import { Link, useLocation } from 'react-router-dom'
import { X, ShieldCheck } from 'lucide-react'
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  Layers, 
  Store, 
  Tag, 
  CreditCard, 
  RefreshCcw, 
  Star, 
  BarChart2, 
  Bell, 
  Users, 
  HelpCircle, 
  Settings 
} from 'lucide-react'

function MobileSidebar({ isOpen, onClose }) {
  const location = useLocation()
  if (!isOpen) return null

  const menuItems = [
    { name: 'Dashboard', path: '/vendor/dashboard', icon: LayoutDashboard },
    { name: 'Orders', path: '/vendor/orders', icon: ShoppingBag, badge: '5' },
    { name: 'Products', path: '/vendor/products', icon: Package },
    { name: 'Inventory', path: '/vendor/inventory', icon: Layers, badge: 'Low' },
    { name: 'Shop Management', path: '/vendor/shop', icon: Store },
    { name: 'Offers & Promotions', path: '/vendor/offers', icon: Tag },
    { name: 'Payments & Settlements', path: '/vendor/settlements', icon: CreditCard },
    { name: 'Returns & Refunds', path: '/vendor/returns', icon: RefreshCcw },
    { name: 'Reviews', path: '/vendor/reviews', icon: Star },
    { name: 'Reports & Analytics', path: '/vendor/reports', icon: BarChart2 },
    { name: 'Notifications', path: '/vendor/notifications', icon: Bell, badge: '12' },
    { name: 'Staff Management', path: '/vendor/staff', icon: Users },
    { name: 'Support', path: '/vendor/support', icon: HelpCircle },
    { name: 'Settings', path: '/vendor/settings', icon: Settings },
  ]

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      {/* Overlay Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer content */}
      <aside className="relative flex flex-col w-64 max-w-xs bg-white border-r border-slate-200 text-slate-700 animate-in slide-in-from-left duration-200">
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5B4CF5] to-[#6366F1] flex items-center justify-center text-white shadow-sm">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight leading-none text-slate-900">HealthOil</h1>
              <span className="text-[9px] text-indigo-600 font-semibold uppercase tracking-wider">VendorHub</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item, idx) => {
            const isActive = location.pathname.startsWith(item.path)
            return (
              <Link 
                key={idx}
                to={item.path}
                onClick={onClose}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-[#5B4CF5] to-[#6366F1] text-white shadow-md shadow-indigo-500/20' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.name}</span>
                {item.badge && (
                  <span className={`ml-auto px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </aside>
    </div>
  )
}

export default MobileSidebar
