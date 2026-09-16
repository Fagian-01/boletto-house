'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  Calendar, 
  ShoppingBag, 
  Ticket, 
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users & Roles', href: '/admin/users', icon: Users, comingSoon: true },
    { label: 'Role Requests', href: '/admin/role-requests', icon: UserCheck, comingSoon: true },
    { label: 'Events Monitor', href: '/admin/events', icon: Calendar, comingSoon: true },
    { label: 'Orders & Payments', href: '/admin/orders', icon: ShoppingBag, comingSoon: true },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <aside className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen border-r border-gray-800">
      {/* Brand Header */}
      <div className="p-6 border-b border-gray-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#B91C1C] flex items-center justify-center text-white shadow-lg shadow-red-900/50">
          <ShieldAlert className="w-5 h-5 text-[#F2C94C]" />
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-white block leading-none">BOLETTO</span>
          <span className="text-[10px] font-semibold tracking-widest text-[#F2C94C] block mt-1 uppercase">ADMIN PORTAL</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6 space-y-1.5">
        <div className="px-3 pb-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Management</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.comingSoon ? '#' : item.href}
              className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                active 
                  ? 'bg-[#B91C1C] text-white shadow-lg shadow-red-900/30' 
                  : 'hover:bg-gray-800/60 text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${active ? 'text-[#F2C94C]' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.comingSoon && (
                <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">Soon</span>
              )}
            </Link>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-gray-800/80 bg-gray-900/50">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs border border-amber-500/30">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="overflow-hidden">
            <span className="text-xs font-bold text-white block truncate">{user?.name || 'Platform Admin'}</span>
            <span className="text-[10px] text-gray-500 block truncate">{user?.email || 'admin@boletto.house'}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors border border-red-500/20"
        >
          <LogOut className="w-3.5 h-3.5" /> Log out
        </button>
      </div>
    </aside>
  );
}
