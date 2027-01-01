import React, { useState, useEffect, useRef } from 'react'
import { 
  Bell, 
  CheckCircle2, 
  FileCheck, 
  CheckSquare, 
  ShoppingBag, 
  RotateCcw, 
  AlertTriangle, 
  ShieldCheck, 
  X, 
  Check, 
  Trash2, 
  ExternalLink,
  Loader2,
  Inbox,
  RefreshCw
} from 'lucide-react'
import { 
  getNotificationsApi, 
  markNotificationReadApi, 
  markAllNotificationsReadApi, 
  deleteNotificationApi, 
  clearAllNotificationsApi 
} from '../ApiServices/adminService'
import ConfirmDeleteModal from './ConfirmDeleteModal'

function formatTimeAgo(dateString) {
  if (!dateString) return 'Just now'
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now - date) / 1000)

  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
}

const getNotifIconInfo = (type) => {
  switch (type) {
    case 'verification':
      return {
        icon: FileCheck,
        iconBg: 'bg-amber-100 text-amber-700'
      }
    case 'approval':
      return {
        icon: CheckSquare,
        iconBg: 'bg-blue-100 text-blue-700'
      }
    case 'orders':
      return {
        icon: ShoppingBag,
        iconBg: 'bg-emerald-100 text-emerald-700'
      }
    case 'returns':
      return {
        icon: RotateCcw,
        iconBg: 'bg-rose-100 text-rose-700'
      }
    case 'users':
      return {
        icon: CheckCircle2,
        iconBg: 'bg-purple-100 text-purple-700'
      }
    case 'system':
    default:
      return {
        icon: ShieldCheck,
        iconBg: 'bg-teal-100 text-teal-700'
      }
  }
}

export default function NotificationsPanel({ isOpen, onClose, onNavigate, onUnreadCountChange }) {
  const panelRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState('all') // 'all' | 'unread' | 'system'
  const [notifications, setNotifications] = useState([])
  const [confirmState, setConfirmState] = useState({ isOpen: false, mode: null, id: null })
  const [confirmLoading, setConfirmLoading] = useState(false)

  const fetchLiveNotifications = async (isBackground = false) => {
    if (!isBackground) setLoading(true)
    else setRefreshing(true)

    try {
      const res = await getNotificationsApi()
      if (res && res.success && Array.isArray(res.notifications)) {
        setNotifications(res.notifications)
        if (onUnreadCountChange) {
          onUnreadCountChange(res.unreadCount || 0)
        }
      }
    } catch (err) {
      console.error('Failed to load notifications from API:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Fetch when opened
  useEffect(() => {
    if (isOpen) {
      fetchLiveNotifications()
    }
  }, [isOpen])

  // Close panel on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose()
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleMarkAllAsRead = async () => {
    // Optimistic UI update
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })))
    if (onUnreadCountChange) onUnreadCountChange(0)

    try {
      await markAllNotificationsReadApi()
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  const handleClearAll = () => {
    setConfirmState({ isOpen: true, mode: 'all', id: null })
  }

  const handleConfirmAction = async () => {
    setConfirmLoading(true)
    try {
      if (confirmState.mode === 'all') {
        setNotifications([])
        if (onUnreadCountChange) onUnreadCountChange(0)
        await clearAllNotificationsApi()
      } else if (confirmState.mode === 'single' && confirmState.id) {
        const target = notifications.find(n => n._id === confirmState.id)
        setNotifications(prev => prev.filter(n => n._id !== confirmState.id))
        if (target?.unread && onUnreadCountChange) {
          onUnreadCountChange(prev => Math.max(0, prev - 1))
        }
        await deleteNotificationApi(confirmState.id)
      }
      setConfirmState({ isOpen: false, mode: null, id: null })
    } catch (err) {
      console.error('Failed to delete notifications:', err)
    } finally {
      setConfirmLoading(false)
    }
  }

  const handleMarkSingleAsRead = async (id, e) => {
    if (e) e.stopPropagation()
    
    // Optimistic UI update
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, unread: false } : n))
    if (onUnreadCountChange) {
      onUnreadCountChange(prev => Math.max(0, prev - 1))
    }

    try {
      await markNotificationReadApi(id)
    } catch (err) {
      console.error('Failed to mark notification as read:', err)
    }
  }

  const handleDeleteSingle = (id, e) => {
    if (e) e.stopPropagation()
    setConfirmState({ isOpen: true, mode: 'single', id })
  }

  const handleNotificationClick = async (notif) => {
    if (notif.unread) {
      handleMarkSingleAsRead(notif._id)
    }
    onClose()
    if (notif.link) {
      onNavigate(notif.link)
    }
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return n.unread
    if (filter === 'system') return n.type === 'system'
    return true
  })

  const unreadCount = notifications.filter(n => n.unread).length

  return (
    <div 
      ref={panelRef}
      className="absolute right-0 top-14 w-80 sm:w-96 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden text-left animate-in fade-in slide-in-from-top-2 duration-200"
    >
      {/* Header */}
      <div className="px-5 py-4 bg-[#0A1931] text-white flex items-center justify-between border-b border-blue-900/40">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-300" />
          <h3 className="font-bold text-sm">Notifications</h3>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {unreadCount} new
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Refresh button */}
          <button
            onClick={() => fetchLiveNotifications(true)}
            title="Refresh notifications"
            className="p-1 hover:bg-white/20 rounded-md transition-colors text-xs font-medium text-blue-100 cursor-pointer flex items-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          {notifications.length > 0 && unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              title="Mark all as read"
              className="p-1 hover:bg-white/20 rounded-md transition-colors text-xs font-medium text-blue-100 cursor-pointer flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Read all</span>
            </button>
          )}

          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-md transition-colors text-white cursor-pointer ml-1"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center border-b border-gray-100 bg-gray-50/70 px-4 py-2 gap-2 text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
            filter === 'all' ? 'bg-[#183B6B] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
            filter === 'unread' ? 'bg-[#183B6B] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilter('system')}
          className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
            filter === 'system' ? 'bg-[#183B6B] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          System
        </button>

        {notifications.length > 0 && (
          <button
            onClick={handleClearAll}
            className="ml-auto text-gray-400 hover:text-red-500 transition-colors cursor-pointer p-1"
            title="Clear all notifications"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Content Body */}
      <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-100 custom-scrollbar">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-gray-400 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-xs font-medium">Loading live notifications...</span>
          </div>
        ) : filteredNotifications.length === 0 ? (
          /* Empty State */
          <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 mb-3 border border-blue-100">
              <Inbox className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-gray-800 mb-1">No Notifications</h4>
            <p className="text-xs text-gray-500 max-w-[220px]">
              {filter === 'unread' 
                ? "You have read all your notifications!" 
                : "You're all caught up! No alerts or notifications."}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const { icon: Icon, iconBg } = getNotifIconInfo(notif.type)
            return (
              <div
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-3.5 hover:bg-blue-50/50 transition-colors cursor-pointer flex gap-3 relative group ${
                  notif.unread ? 'bg-blue-50/25' : 'bg-white'
                }`}
              >
                {/* Left Icon Badge */}
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Right Text Content */}
                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <h5 className={`text-xs font-bold truncate ${notif.unread ? 'text-gray-900 font-extrabold' : 'text-gray-700 font-medium'}`}>
                      {notif.title}
                    </h5>
                    <span className="text-[10px] text-gray-400 shrink-0 font-medium">
                      {formatTimeAgo(notif.createdAt)}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                    {notif.message}
                  </p>

                  {/* Action link indicator */}
                  {notif.link && (
                    <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-blue-600 group-hover:underline">
                      <span>View details</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </div>
                  )}
                </div>

                {/* Right Actions: Delete button & Unread Indicator */}
                <div className="absolute right-2.5 top-3 flex flex-col items-center gap-2">
                  {notif.unread && (
                    <button
                      onClick={(e) => handleMarkSingleAsRead(notif._id, e)}
                      title="Mark as read"
                      className="w-2.5 h-2.5 rounded-full bg-blue-600 hover:scale-125 transition-transform"
                    />
                  )}
                  <button
                    onClick={(e) => handleDeleteSingle(notif._id, e)}
                    title="Delete notification"
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-opacity p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
        <button
          onClick={() => {
            onNavigate('/admin/support')
            onClose()
          }}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
        >
          View All Support & System Activity →
        </button>
      </div>

      <ConfirmDeleteModal
        isOpen={confirmState.isOpen}
        title={confirmState.mode === 'all' ? 'Clear All Notifications' : 'Delete Notification'}
        itemName={confirmState.mode === 'all' ? 'All notifications' : 'This notification'}
        message={
          confirmState.mode === 'all'
            ? 'Are you sure you want to clear all notifications? This action cannot be undone.'
            : 'Are you sure you want to delete this notification?'
        }
        confirmLabel={confirmState.mode === 'all' ? 'Clear All' : 'Delete'}
        loading={confirmLoading}
        onCancel={() => setConfirmState({ isOpen: false, mode: null, id: null })}
        onConfirm={handleConfirmAction}
      />
    </div>
  )
}
