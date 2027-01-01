import { useState, useEffect } from 'react'
import axios from 'axios'
import { API_URL } from '../../ApiServices/vendorAuthService'
import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { 
  TrendingUp, 
  ShoppingBag, 
  Clock, 
  Package, 
  RotateCcw,
  Plus,
  ChevronDown,
  AlertTriangle,
  Info,
  Loader2,
  ArrowRight
} from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const [salesRange, setSalesRange] = useState('this_week')
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const [stats, setStats] = useState({
    totalSales: 0,
    rangeSales: 0,
    totalOrders: 0,
    pendingOrders: 0,
    lowStock: 0,
    returns: 0,
    salesOverview: [],
    topSelling: [],
    alerts: [],
    recentOrders: []
  })

  const rangeOptions = [
    { key: 'today', label: 'Today' },
    { key: 'this_week', label: 'This Week' },
    { key: 'this_month', label: 'This Month' },
    { key: 'all', label: 'All Time' }
  ]

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('vendorToken')
        if (!token) return
        const res = await axios.get(`${API_URL}/vendors/dashboard/stats?range=${salesRange}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.data?.success && res.data?.data) {
          setStats(res.data.data)
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [salesRange])

  const salesData = Array.isArray(stats.salesOverview) && stats.salesOverview.length > 0
    ? stats.salesOverview
    : [{ day: 'Today', sales: 0, orders: 0 }]

  const topSelling = Array.isArray(stats.topSelling) ? stats.topSelling : []
  const alerts = Array.isArray(stats.alerts) ? stats.alerts : []

  const StatusBadge = ({ status }) => {
    switch (status) {
      case 'New':
      case 'Pending':
        return <span className="bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md text-[10px] font-bold">New</span>
      case 'Accepted':
        return <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md text-[10px] font-bold">Accepted</span>
      case 'Preparing':
      case 'Packed':
        return <span className="bg-orange-50 text-orange-600 px-2.5 py-1 rounded-md text-[10px] font-bold">{status}</span>
      case 'Shipped':
      case 'In Transit':
        return <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-md text-[10px] font-bold">{status}</span>
      case 'Delivered':
        return <span className="bg-green-50 text-green-600 px-2.5 py-1 rounded-md text-[10px] font-bold">Delivered</span>
      case 'Cancelled':
      case 'Returned':
        return <span className="bg-rose-50 text-rose-600 px-2.5 py-1 rounded-md text-[10px] font-bold">{status}</span>
      default:
        return <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md text-[10px] font-bold">{status}</span>
    }
  }

  const AlertIcon = ({ type }) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0" />
      case 'error': return <div className="w-4 h-4 rounded-full border-2 border-red-500 text-red-500 flex items-center justify-center text-[10px] font-bold shrink-0">!</div>
      case 'info': return <Info className="w-4 h-4 text-blue-500 shrink-0" />
      case 'success': return <div className="w-4 h-4 rounded-full border-2 border-green-500 text-green-500 flex items-center justify-center text-[10px] font-bold shrink-0">✓</div>
      default: return null
    }
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">Track your sales, fulfillment, and store performance</p>
        </div>
        <button
          onClick={() => navigate('/vendor/products/add')}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#5B4CF5] to-[#6366F1] hover:opacity-95 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-500/20 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {/* 5 Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-[#5B4CF5]" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-0.5">Total Sales</p>
              <h3 className="text-xl font-bold text-slate-900">₹{(stats.totalSales || 0).toLocaleString('en-IN')}</h3>
              <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Lifetime paid revenue</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-0.5">Total Orders</p>
              <h3 className="text-xl font-bold text-slate-900">{stats.totalOrders}</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">All store orders</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-0.5">Pending Orders</p>
              <h3 className="text-xl font-bold text-slate-900">{stats.pendingOrders}</h3>
            </div>
          </div>
          <button onClick={() => navigate('/vendor/orders')} className="text-[11px] font-bold text-[#5B4CF5] mt-2 hover:underline text-left cursor-pointer">View all orders &gt;</button>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-0.5">Low Stock</p>
              <h3 className="text-xl font-bold text-slate-900">{stats.lowStock}</h3>
            </div>
          </div>
          <button onClick={() => navigate('/vendor/inventory')} className="text-[11px] font-bold text-amber-600 mt-2 hover:underline text-left cursor-pointer">View products &gt;</button>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80 flex flex-col justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-cyan-50 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5 text-cyan-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-0.5">Returns / Cancelled</p>
              <h3 className="text-xl font-bold text-slate-900">{stats.returns}</h3>
            </div>
          </div>
          <button onClick={() => navigate('/vendor/returns')} className="text-[11px] font-bold text-[#5B4CF5] mt-2 hover:underline text-left cursor-pointer">View returns &gt;</button>
        </div>
      </div>

      {/* Row 2: Chart & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Overview */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800">Sales Overview</h3>
            <div className="relative">
              <button
                type="button"
                onClick={() => setRangeMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                {rangeOptions.find((o) => o.key === salesRange)?.label || 'This Week'}
                <ChevronDown className="w-3 h-3" />
              </button>
              {rangeMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-36 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-20 text-xs">
                  {rangeOptions.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setSalesRange(opt.key)
                        setRangeMenuOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 hover:bg-gray-50 cursor-pointer ${salesRange === opt.key ? 'font-bold text-emerald-700 bg-emerald-50/50' : 'text-gray-700'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-[10px] text-gray-400 font-medium">Period Sales</p>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-gray-800">₹{(stats.rangeSales || 0).toLocaleString('en-IN')}</h2>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-bold">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#5B4CF5] block"></span> <span className="text-slate-500">Sales (₹)</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 block"></span> <span className="text-slate-500">Orders</span></div>
            </div>
          </div>

          <div className="h-64 w-full relative">
            {loading && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10">
                <Loader2 className="w-5 h-5 animate-spin text-[#5B4CF5]" />
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B4CF5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#5B4CF5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(val) => val >= 1000 ? `${val / 1000}K` : val} />
                <Tooltip formatter={(val, name) => [name === 'sales' ? `₹${Number(val).toLocaleString('en-IN')}` : val, name === 'sales' ? 'Sales' : 'Orders']} />
                <Area type="monotone" dataKey="sales" stroke="#5B4CF5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 shadow-2xs border border-slate-200/80 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-900">Recent Orders</h3>
            <button
              onClick={() => navigate('/vendor/orders')}
              className="text-xs font-bold text-[#5B4CF5] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            {(!stats.recentOrders || stats.recentOrders.length === 0) ? (
              <div className="py-12 text-center text-xs text-gray-400">No orders received yet.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[10px] text-gray-400 font-medium">
                    <th className="pb-3 font-normal">Order ID</th>
                    <th className="pb-3 font-normal">Product</th>
                    <th className="pb-3 font-normal">Amount</th>
                    <th className="pb-3 font-normal">Status</th>
                    <th className="pb-3 font-normal">Action</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-gray-50">
                  {stats.recentOrders.map((order, idx) => (
                    <tr key={order._id || idx}>
                      <td className="py-3">
                        <div className="font-bold text-gray-700">{order.orderId}</div>
                        <div className="text-[9px] text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleString()}</div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          {order.items && order.items.length > 0 && order.items[0].image ? (
                            <img src={order.items[0].image} alt={order.items[0].productName} className="w-8 h-8 rounded object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded bg-gray-50 flex items-center justify-center text-sm">📦</div>
                          )}
                          <span className="font-bold text-gray-700 max-w-[120px] truncate">{order.items && order.items.length > 0 ? order.items[0].productName : 'Product'}</span>
                        </div>
                      </td>
                      <td className="py-3 font-bold text-gray-700">₹{order.totalAmount}</td>
                      <td className="py-3"><StatusBadge status={order.status} /></td>
                      <td className="py-3">
                        {['New', 'Pending'].includes(order.status) ? (
                          <button className="bg-gradient-to-r from-[#5B4CF5] to-[#6366F1] hover:opacity-95 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer shadow-xs" onClick={() => navigate('/vendor/orders')}>
                            Accept / Decline
                          </button>
                        ) : (
                          <button className="border border-slate-200 text-slate-600 hover:bg-slate-50 px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer" onClick={() => navigate('/vendor/orders')}>
                            View Order
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <span className="text-[11px] text-slate-500">
              Showing {stats.recentOrders?.length || 0} of {stats.totalOrders} orders
            </span>
            <button
              type="button"
              onClick={() => navigate('/vendor/orders')}
              className="text-[11px] font-bold text-[#5B4CF5] hover:underline flex items-center gap-1 cursor-pointer"
            >
              View All Orders <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Top Selling Products + Store Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-900 text-sm">Top Selling Products</h3>
            <button onClick={() => navigate('/vendor/products')} className="text-[11px] font-bold text-[#5B4CF5] hover:underline cursor-pointer">View all</button>
          </div>
          {topSelling.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">No products added yet.</div>
          ) : (
            <div className="space-y-4 flex-1">
              {topSelling.map((item, idx) => (
                <div key={idx} className="flex gap-3 items-center">
                  <div className="w-10 h-10 rounded bg-gray-50 flex items-center justify-center text-lg shrink-0 border border-gray-100 overflow-hidden">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>🛢️</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-gray-800 truncate">{item.name}</h4>
                    <div className="flex justify-between mt-1 text-[10px] text-gray-500">
                      <span className="font-bold text-green-600">₹{Number(item.price || 0).toLocaleString('en-IN')}</span>
                      <span>Sold: {item.sold}</span>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-0.5">Stock: {item.stock} units</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-2xs border border-slate-200/80 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-900 text-sm">Store Alerts</h3>
            <button onClick={() => navigate('/vendor/inventory')} className="text-[11px] font-bold text-[#5B4CF5] hover:underline cursor-pointer">Manage Inventory</button>
          </div>
          <div className="space-y-3 flex-1">
            {alerts.map((alert, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50/70 border border-gray-100">
                <AlertIcon type={alert.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-700 font-medium">{alert.msg}</p>
                  <span className="text-[10px] text-gray-400">{alert.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Banner */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-50 border border-green-100 flex items-center justify-center">
            <span className="text-green-500 text-xl">🍃</span>
          </div>
          <p className="text-xs text-gray-700 font-medium">Keep your catalogue updated and maintain high performance to grow your business on HealthOil.</p>
        </div>
      </div>
    </div>
  )
}
