'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { Input, Textarea, Select } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ProtectedRoute from '@/components/ProtectedRoute';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import type { Event } from '@/types';

function CreateEventContent() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    event_date: '',
    status: 'draft',
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    try {
      const data = await api.post<{ event: Event }>('/events', {
        title: form.title,
        description: form.description || null,
        location: form.location,
        event_date: form.event_date,
        status: form.status,
      });
      router.push(`/organizer/events/${data.event.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.validationErrors) {
          const mapped: Record<string, string> = {};
          for (const [key, messages] of Object.entries(err.validationErrors)) {
            mapped[key] = messages[0];
          }
          setFieldErrors(mapped);
        } else {
          setError(err.message);
        }
      } else {
        setError('Gagal membuat event.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <OrganizerSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-8">Buat Event Baru</h1>

          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl p-6 sm:p-8">
            {error && (
              <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Judul Event"
                placeholder="Masukkan judul event"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                error={fieldErrors.title}
                required
              />

              <Textarea
                label="Deskripsi"
                placeholder="Jelaskan detail event kamu"
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                error={fieldErrors.description}
              />

              <Input
                label="Lokasi"
                placeholder="Nama venue / lokasi"
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                error={fieldErrors.location}
                required
              />

              <Input
                label="Tanggal & Waktu Event"
                type="datetime-local"
                value={form.event_date}
                onChange={(e) => updateField('event_date', e.target.value)}
                error={fieldErrors.event_date}
                required
              />

              <Select
                label="Status"
                value={form.status}
                onChange={(e) => updateField('status', (e.target as HTMLSelectElement).value)}
                error={fieldErrors.status}
              >
                <option value="draft">Draf</option>
                <option value="published">Dipublikasi</option>
              </Select>

              <div className="flex gap-3 pt-2">
                <Button type="submit" loading={loading} size="lg">
                  Buat Event
                </Button>
                <Button type="button" variant="secondary" size="lg" onClick={() => router.back()}>
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CreateEventPage() {
  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <CreateEventContent />
    </ProtectedRoute>
  );
}
