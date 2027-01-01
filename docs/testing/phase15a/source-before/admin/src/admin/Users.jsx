import { useState, useEffect } from 'react'
import { Search, Mail, Smartphone, Globe, Users as UsersIcon, Loader2, Trash2, Ban, CheckCircle, Plus, Pencil, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { getAllUsers, deleteUserApi, toggleUserStatusApi, createUserAdminApi, updateUserAdminApi } from '../ApiServices/adminService'
import ConfirmDeleteModal from './ConfirmDeleteModal'

function Users() {
  const [userTypeTab, setUserTypeTab] = useState('mobile')
  const [mobileUsers, setMobileUsers] = useState([])
  const [websiteUsers, setWebsiteUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Add / Edit Customer Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [savingUser, setSavingUser] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' })

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers()
      if (data.success) {
        setMobileUsers(data.mobileUsers)
        setWebsiteUsers(data.websiteUsers)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const baseUsers = userTypeTab === 'mobile' ? mobileUsers : websiteUsers
  const currentUsers = baseUsers.filter((u) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
    )
  })
  const totalCustomers = mobileUsers.length + websiteUsers.length

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      const response = await deleteUserApi(deleteTarget.id, userTypeTab)
      if (response.success) {
        if (userTypeTab === 'mobile') {
          setMobileUsers(prev => prev.filter(u => u.id !== deleteTarget.id))
        } else {
          setWebsiteUsers(prev => prev.filter(u => u.id !== deleteTarget.id))
        }
        toast.success('Customer deleted successfully')
        setDeleteTarget(null)
      }
    } catch (error) {
      toast.error(error?.message || 'Error deleting user')
    } finally {
      setDeleteLoading(false)
    }
  }

  const openCreateModal = () => {
    setEditingUser(null)
    setFormData({ name: '', email: '', phone: '', password: '' })
    setIsUserModalOpen(true)
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    setFormData({
      name: user.name || '',
      email: user.email === 'N/A' ? '' : (user.email || ''),
      phone: user.phone === 'N/A' ? '' : (user.phone || ''),
      password: ''
    })
    setIsUserModalOpen(true)
  }

  const handleSaveUser = async (e) => {
    e.preventDefault()
    const cleanName = formData.name.trim()
    const cleanEmail = formData.email.trim().toLowerCase()
    const cleanPhone = formData.phone.replace(/\D/g, '')
    if (cleanName.length < 2) {
      toast.error('Name must be at least 2 characters')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error('Please enter a valid email address')
      return
    }
    if (cleanPhone && (cleanPhone.length < 10 || cleanPhone.length > 15)) {
      toast.error('Phone number must be 10 to 15 digits')
      return
    }
    if (!editingUser && formData.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setSavingUser(true)
    try {
      if (editingUser) {
        const res = await updateUserAdminApi(
          editingUser.id,
          {
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone
          },
          userTypeTab
        )
        if (res?.success) {
          toast.success('Customer updated successfully')
          await fetchUsers()
          setIsUserModalOpen(false)
        }
      } else {
        const res = await createUserAdminApi({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          password: formData.password,
          type: userTypeTab
        })
        if (res?.success) {
          toast.success('Customer created successfully')
          await fetchUsers()
          setIsUserModalOpen(false)
        }
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to save customer')
    } finally {
      setSavingUser(false)
    }
  }

  const handleToggleSuspend = async (id) => {
    try {
      const response = await toggleUserStatusApi(id, userTypeTab)
      if (response.success) {
        const updateUsers = (users) => users.map(u => u.id === id ? { ...u, status: response.status } : u)
        if (userTypeTab === 'mobile') {
          setMobileUsers(prev => updateUsers(prev))
        } else {
          setWebsiteUsers(prev => updateUsers(prev))
        }
      }
    } catch (error) {
      alert("Error updating user status")
    }
  }

  return (
    <div className="space-y-8 text-left">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#b89547]/15 pb-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#031d13] tracking-tight">Customer Database</h2>
          <p className="text-xs text-gray-500 mt-1">Review active customers, order volumes, and individual shopping histories.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#031d13] text-[#FAF4E8] hover:bg-[#052e1e] text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#D4AF37]" />
            Add Customer
          </button>
          <div className="bg-white border border-[#b89547]/30 px-4 py-2 rounded-xl flex items-center gap-3 shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-[#FAF4E8] flex items-center justify-center text-[#D4AF37]">
              <UsersIcon className="w-4 h-4 text-[#b89547]" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Customers</p>
              <p className="text-lg font-bold text-[#031d13] leading-none mt-0.5">{totalCustomers}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#b89547]/20 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-6">
          
          {/* Tabs */}
          <div className="flex items-center gap-2 bg-[#FAF4E8]/50 p-1 rounded-xl w-full md:w-auto">
            <button
              onClick={() => setUserTypeTab('mobile')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer border-none ${
                userTypeTab === 'mobile' 
                  ? 'bg-white text-[#031d13] shadow-sm ring-1 ring-gray-200/50' 
                  : 'bg-transparent text-gray-500 hover:text-[#031d13]'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              Mobile Users
              <span className="ml-1 bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-[9px]">{mobileUsers.length}</span>
            </button>
            <button
              onClick={() => setUserTypeTab('website')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer border-none ${
                userTypeTab === 'website' 
                  ? 'bg-white text-[#031d13] shadow-sm ring-1 ring-gray-200/50' 
                  : 'bg-transparent text-gray-500 hover:text-[#031d13]'
              }`}
            >
              <Globe className="w-4 h-4" />
              Website Users
              <span className="ml-1 bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-[9px]">{websiteUsers.length}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#b89547]/25 rounded-xl px-3 py-2 w-full md:w-72 shadow-sm focus-within:border-[#031d13] transition-colors">
            <Search className="w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${userTypeTab} customers...`} 
              className="bg-transparent text-xs outline-none w-full text-[#031d13] placeholder-gray-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#b89547]/20 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="pb-3 pl-2">Customer Name</th>
                <th className="pb-3">Contact Details</th>
                <th className="pb-3">Join Date</th>
                <th className="pb-3 text-center">Total Orders</th>
                <th className="pb-3">Total Spent</th>
                <th className="pb-3 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center">
                    <Loader2 className="w-6 h-6 text-[#D4AF37] animate-spin mx-auto" />
                  </td>
                </tr>
              ) : currentUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-400">
                    No {userTypeTab} customers found.
                  </td>
                </tr>
              ) : (
                currentUsers.map((user, idx) => (
                  <tr key={idx} className={`text-gray-600 transition-colors duration-150 ${user.status === 'suspended' ? 'bg-red-50/50 opacity-60' : 'hover:bg-[#FAF4E8]/30'}`}>
                    <td className="py-4 pl-2 font-bold text-[#031d13] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#FAF4E8] border border-[#b89547]/30 flex items-center justify-center text-[#031d13] font-bold text-sm shrink-0 shadow-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        {user.name}
                        {user.status === 'suspended' && (
                          <span className="ml-2 bg-red-100 text-red-600 text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase">Suspended</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="text-[#031d13] font-semibold">{user.phone}</div>
                      <div className="text-[10px] text-gray-500">{user.email}</div>
                    </td>
                    <td className="py-4 text-gray-500 font-medium">{user.date}</td>
                    <td className="py-4 text-center">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-50 font-bold text-[#031d13] border border-gray-100">
                        {user.orders}
                      </span>
                    </td>
                    <td className="py-4 font-semibold text-[#b89547]">{user.spent}</td>
                    <td className="py-4 text-right pr-2">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleToggleSuspend(user.id)}
                          title={user.status === 'suspended' ? "Activate User" : "Suspend User"}
                          className={`p-2 bg-white border rounded-xl transition-all duration-200 cursor-pointer shadow-sm ${
                            user.status === 'suspended' 
                              ? 'border-green-200 text-green-500 hover:bg-green-50' 
                              : 'border-orange-200 text-orange-500 hover:bg-orange-50'
                          }`}
                        >
                          {user.status === 'suspended' ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        </button>
                        
                        <button 
                          onClick={() => openEditModal(user)}
                          title="Edit Customer"
                          className="p-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-[#031d13] transition-all duration-200 cursor-pointer shadow-sm"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button 
                          onClick={() => setDeleteTarget(user)}
                          title="Delete User"
                          className="p-2 bg-white border border-red-200 rounded-xl text-red-500 hover:bg-red-50 transition-all duration-200 cursor-pointer shadow-sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Customer Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md border border-[#b89547]/25 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-[#FAF4E8]/40">
              <h3 className="text-base font-serif font-bold text-[#031d13]">
                {editingUser ? 'Edit Customer' : `Add ${userTypeTab === 'mobile' ? 'Mobile' : 'Website'} Customer`}
              </h3>
              <button
                onClick={() => setIsUserModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter customer name"
                  className="w-full px-3.5 py-2.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-[#031d13]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="customer@example.com"
                  className="w-full px-3.5 py-2.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-[#031d13]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className="w-full px-3.5 py-2.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-[#031d13]"
                />
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:border-[#031d13]"
                  />
                </div>
              )}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="px-4 py-2 text-xs font-bold text-[#FAF4E8] bg-[#031d13] hover:bg-[#052e1e] rounded-xl cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
                >
                  {savingUser && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingUser ? 'Save Changes' : 'Create Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Customer"
        itemName={deleteTarget?.name}
        message="Are you sure you want to permanently delete this customer account? This action cannot be undone."
        loading={deleteLoading}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default Users
