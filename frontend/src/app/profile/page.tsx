'use client';

import { useAuth } from '@/contexts/AuthContext';
// Profile page - read only
import { PageSpinner } from '@/components/ui/Spinner';
import ProtectedRoute from '@/components/ProtectedRoute';

function ProfileContent() {
  const { user } = useAuth();

  if (!user) return <PageSpinner />;

  const roleLabels: Record<string, string> = {
    customer: 'Customer',
    organizer: 'Organizer',
    gate_staff: 'Gate Staff',
    platform_admin: 'Platform Admin',
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-8">Profil Saya</h1>

      <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden">
        {/* Avatar header */}
        <div className="h-24 bg-gradient-to-r from-[var(--brand-primary)]/20 to-[var(--brand-accent)]/20 relative">
          <div className="absolute -bottom-10 left-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-white text-2xl font-bold border-4 border-[var(--surface-secondary)]">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        <div className="pt-14 px-6 pb-6">
          <div className="space-y-5">
            <div>
              <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium">
                Nama
              </label>
              <p className="text-lg text-[var(--text-primary)] font-semibold mt-0.5">
                {user.name}
              </p>
            </div>

            <div className="border-t border-[var(--border-primary)] pt-5">
              <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium">
                Email
              </label>
              <p className="text-[var(--text-primary)] mt-0.5">
                {user.email}
              </p>
            </div>

            <div className="border-t border-[var(--border-primary)] pt-5">
              <label className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-medium">
                Role
              </label>
              <div className="mt-1">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/25">
                  {roleLabels[user.role] || user.role}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-[var(--text-muted)]">
        Untuk mengubah profil, silakan hubungi administrator.
      </p>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
