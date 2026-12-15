"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading, isSidebarCollapsed, toggleSidebar } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: 'fa-house' },
    { name: 'Kendaraan', href: '/vehicles', icon: 'fa-car' },
    { name: 'Sparepart', href: '/spareparts', icon: 'fa-toolbox' },
    { name: 'Riwayat Ganti', href: '/replacements', icon: 'fa-clock-rotate-left' },
    { name: 'Catat BBM', href: '/fuel-logs', icon: 'fa-gas-pump' },
    { name: 'Pengaturan', href: '/settings', icon: 'fa-gear' },
    ...(user?.is_admin ? [{ name: 'User', href: '/users', icon: 'fa-users' }] : []),
    { name: 'Panduan', href: '/panduan', icon: 'fa-circle-question' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Navbar */}
      <div className="md:hidden bg-blue-900 text-white px-4 h-16 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <Link href="/dashboard" className="text-lg font-bold flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-blue-800 border border-blue-700 flex items-center justify-center">
            <i className="fa-solid fa-wrench text-sm text-blue-200"></i>
          </span>
          <span>Vehicle Part</span>
        </Link>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="px-3 py-1.5 rounded-lg bg-blue-800 hover:bg-blue-700 text-sm font-medium flex items-center gap-2 transition-colors"
          aria-label="Toggle Menu"
        >
          <i className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
          <span>{isMobileMenuOpen ? 'Tutup' : 'Menu'}</span>
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`${
          isMobileMenuOpen ? 'block fixed inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto' : 'hidden'
        } md:flex md:flex-col md:static md:inset-auto md:max-h-none md:sticky md:top-0 md:h-screen md:overflow-y-auto w-full ${
          isSidebarCollapsed ? 'md:w-20' : 'md:w-64'
        } bg-blue-900 text-white flex-shrink-0 transition-all duration-200 shadow-lg`}
      >
        <div className={`hidden md:flex items-center ${isSidebarCollapsed ? 'justify-center px-3' : 'justify-between px-5'} py-5 border-b border-blue-800`}>
          {!isSidebarCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight whitespace-nowrap">
              <span className="w-8 h-8 rounded-lg bg-blue-800 border border-blue-700 flex items-center justify-center">
                <i className="fa-solid fa-wrench text-sm text-blue-200"></i>
              </span>
              <span>Vehicle Part</span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-blue-200 hover:bg-blue-800 hover:text-white transition-colors"
            title={isSidebarCollapsed ? 'Perluas Sidebar' : 'Kecilkan Sidebar'}
            aria-label={isSidebarCollapsed ? 'Perluas Sidebar' : 'Kecilkan Sidebar'}
          >
            <i className={`fa-solid ${isSidebarCollapsed ? 'fa-angles-right' : 'fa-angles-left'}`}></i>
          </button>
        </div>
        <div className={`${isSidebarCollapsed ? 'md:px-2' : 'md:px-3.5'} px-4 py-4 flex-1`}>
          {!isSidebarCollapsed && (
            <div className="mb-5 px-3 py-2.5 rounded-xl bg-blue-800 border border-blue-700 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-700 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-user text-xs text-blue-100"></i>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-blue-200">{user?.is_admin ? 'Administrator' : 'Pengguna'}</p>
              </div>
            </div>
          )}
          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  title={isSidebarCollapsed ? item.name : undefined}
                  className={`flex items-center ${isSidebarCollapsed ? 'md:justify-center md:px-2' : ''} px-3.5 py-2.5 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-blue-800 text-white font-semibold shadow-sm border border-blue-700' 
                      : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <i className={`fa-solid ${item.icon} hidden md:inline-block ${isSidebarCollapsed ? 'text-lg' : 'w-6 text-center mr-2'}`}></i>
                  <span className={isSidebarCollapsed ? 'md:hidden' : ''}>{item.name}</span>
                </Link>
              );
            })}
            <button 
              onClick={logout}
              title={isSidebarCollapsed ? 'Logout' : undefined}
              className={`w-full flex items-center ${isSidebarCollapsed ? 'md:justify-center md:px-2' : ''} text-left px-3.5 py-2.5 mt-4 rounded-xl text-red-300 hover:bg-red-900/40 hover:text-red-200 transition-colors cursor-pointer`}
            >
              <i className={`fa-solid fa-right-from-bracket hidden md:inline-block ${isSidebarCollapsed ? 'text-lg' : 'w-6 text-center mr-2'}`}></i>
              <span className={isSidebarCollapsed ? 'md:hidden' : ''}>Logout</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 overflow-auto p-4 md:p-8">
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
