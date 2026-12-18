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
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users & Roles', href: '/admin/users', icon: Users },
    { label: 'Role Requests', href: '/admin/role-requests', icon: UserCheck },
    { label: 'Events Monitor', href: '/admin/events', icon: Calendar },
    { label: 'Orders & Payments', href: '/admin/orders', icon: ShoppingBag },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <aside className="w-64 bg-[var(--surface-secondary)] border-r border-[var(--border-primary)] flex flex-col min-h-screen">
      {/* Brand Header */}
      <div className="p-6 border-b border-[var(--border-primary)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)] flex items-center justify-center shadow-sm">
            <ShieldAlert className="w-5 h-5 text-[var(--brand-accent)]" />
          </div>
          <div>
            <span className="text-base font-display font-bold tracking-tight text-[var(--text-primary)] block leading-none">
              BOLETTO
            </span>
            <span className="text-[10px] font-semibold tracking-widest text-[var(--brand-primary)] block mt-1 uppercase">
              Admin Portal
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6 space-y-1.5">
        <div className="px-3 pb-2 text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          Management
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                active 
                  ? 'bg-[var(--brand-primary)] text-white shadow-sm' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[var(--brand-accent)]' : ''}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-[var(--border-primary)] bg-[var(--surface-tertiary)]">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--brand-accent)]/20 text-[var(--brand-accent)] flex items-center justify-center font-bold text-xs border border-[var(--brand-accent)]/30">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="overflow-hidden flex-1">
            <span className="text-xs font-bold text-[var(--text-primary)] block truncate">
              {user?.name || 'Platform Admin'}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] block truncate">
              {user?.email || 'admin@boletto.house'}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 transition-colors border border-[var(--status-danger)]/20"
        >
          <LogOut className="w-3.5 h-3.5" /> Log out
        </button>
      </div>
    </aside>
  );
}
