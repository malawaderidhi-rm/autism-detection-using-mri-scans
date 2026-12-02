import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { Menu, X } from 'lucide-react';

export default function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F5EFEB] text-[#331E15] antialiased font-sans">
      
      {/* Desktop Persistent Sidebar (>= 1024px) */}
      <div className="hidden lg:block shrink-0">
        <Sidebar />
      </div>

      {/* Mobile / Tablet Drawer Overlay (< 1024px) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div 
            className="fixed inset-0 bg-[#331E15]/30 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative z-10 w-80 max-w-[85vw] h-full shadow-2xl">
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#331E15] hover:bg-[#FAF3EB] rounded-2xl transition-colors cursor-pointer"
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Mobile Top Bar (< 1024px) */}
        <div className="lg:hidden bg-[#FCF8F3] border-b border-[#E8DFD5] px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-2xs">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex items-center space-x-2 text-xs font-bold text-[#8E4830] bg-white border border-[#E8DFD5] px-3.5 py-2 rounded-xl hover:bg-[#FAF3EB] transition-colors cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
          <span className="font-serif font-bold text-sm text-[#331E15]">ASD MRI ANALYSIS</span>
        </div>

        {/* Viewport Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1920px] w-full mx-auto">
          <Header />
          <Outlet />
        </main>
      </div>

    </div>
  );
}
