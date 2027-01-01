import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import VendorSidebar from '../components/VendorSidebar'
import VendorNavbar from '../components/VendorNavbar'
import MobileSidebar from '../components/MobileSidebar'

function VendorLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="h-screen overflow-hidden bg-[#F8FAFC] text-slate-800 font-sans flex w-full">
      
      {/* Desktop Sidebar (hidden on mobile) */}
      <div className="hidden md:flex h-screen shrink-0">
        <VendorSidebar />
      </div>

      {/* Mobile Drawer Sidebar */}
      <MobileSidebar 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
      />

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Top Navbar */}
        <VendorNavbar onMenuToggle={() => setMobileMenuOpen(true)} />

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[100%] mx-auto w-full">
            <Outlet />
          </div>
        </main>

      </div>

    </div>
  )
}

export default VendorLayout
