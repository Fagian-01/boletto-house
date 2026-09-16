'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime, statusLabel } from '@/lib/format';
import Badge, { ticketStatusVariant } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import ProtectedRoute from '@/components/ProtectedRoute';
import GateStaffSidebar from '@/components/GateStaffSidebar';
import type { Ticket } from '@/types';

type CheckInResult =
  | { type: 'success'; message: string; ticket: Ticket }
  | { type: 'error'; message: string };

function CheckInContent() {
  const [qrToken, setQrToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [scannerActive, setScannerActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrRef = useRef<import('html5-qrcode').Html5Qrcode | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCheckIn = useCallback(async (token: string) => {
    if (!token.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setCameraError(null);

    try {
      const data = await api.post<{ message: string; ticket: Ticket }>('/check-in', {
        qr_token: token.trim(),
      });
      const ticket = data.ticket;
      setResult({ type: 'success', message: data.message, ticket });
      setQrToken('');
    } catch (err) {
      if (err instanceof ApiError) {
        setResult({ type: 'error', message: err.message });
      } else {
        setResult({ type: 'error', message: 'Gagal melakukan check-in. Terjadi kesalahan jaringan.' });
      }
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const startScanner = useCallback(async () => {
    setCameraError(null);
    setScannerActive(true);

    setTimeout(async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        if (!html5QrRef.current) {
          html5QrRef.current = new Html5Qrcode('qr-reader');
        }
        const scanner = html5QrRef.current;

        if (scanner.isScanning) {
          await scanner.stop().catch(() => {});
        }

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            setQrToken(decodedText);
            scanner.stop().catch(() => {});
            setScannerActive(false);
            handleCheckIn(decodedText);
          },
          () => {} // ignore scan frame errors
        );
      } catch (err: any) {
        console.error(err);
        setCameraError('Tidak dapat mengakses kamera. Pastikan izin kamera diaktifkan atau gunakan input manual.');
        setScannerActive(false);
      }
    }, 150);
  }, [handleCheckIn]);

  const stopScanner = useCallback(async () => {
    if (html5QrRef.current) {
      try {
        if (html5QrRef.current.isScanning) {
          await html5QrRef.current.stop();
        }
      } catch {
        // ignore
      }
    }
    setScannerActive(false);
  }, []);

  useEffect(() => {
    return () => {
      if (html5QrRef.current?.isScanning) {
        html5QrRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (scannerActive) stopScanner();
    handleCheckIn(qrToken);
  };

  const handleReset = () => {
    setResult(null);
    setQrToken('');
    inputRef.current?.focus();
  };

  const successTicket = result?.type === 'success' ? result.ticket : null;
  const event = successTicket?.order_item?.ticket_type?.event;
  const ticketType = successTicket?.order_item?.ticket_type;
  const customer = successTicket?.order_item?.order?.user;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex bg-[var(--surface-primary)]">
      <GateStaffSidebar />

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--brand-primary)]/10 mb-4">
              <svg className="h-8 w-8 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Gate Check-in Station</h1>
            <p className="mt-1 text-[var(--text-secondary)]">Scan QR code tiket atau masukkan token manual untuk verifikasi masuk</p>
          </div>

          {/* Scanner area */}
          <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden shadow-sm">
            {/* QR camera scanner */}
            <div className="p-4">
              {scannerActive && (
                <div
                  id="qr-reader"
                  ref={scannerRef}
                  className="w-full rounded-lg overflow-hidden mb-4 bg-black"
                />
              )}

              {cameraError && (
                <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm text-center">
                  {cameraError}
                </div>
              )}

              {!scannerActive && !result && (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-48 h-48 border-2 border-dashed border-[var(--border-hover)] rounded-2xl flex items-center justify-center mb-4 bg-[var(--surface-primary)]">
                    <svg className="h-16 w-16 text-[var(--text-muted)]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                    </svg>
                  </div>
                  <Button variant="secondary" onClick={startScanner} loading={loading}>
                    <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                    </svg>
                    Buka Kamera Scanner
                  </Button>
                </div>
              )}

              {scannerActive && (
                <div className="mt-3 text-center">
                  <Button variant="secondary" size="sm" onClick={stopScanner}>
                    Tutup Kamera
                  </Button>
                </div>
              )}
            </div>

            {/* Manual input */}
            <div className="border-t border-[var(--border-primary)] p-4">
              <form onSubmit={handleSubmit} className="space-y-3">
                <Input
                  ref={inputRef}
                  label="Token QR Manual"
                  placeholder="Masukkan atau tempel QR token di sini"
                  value={qrToken}
                  onChange={(e) => setQrToken(e.target.value)}
                  autoComplete="off"
                />
                <Button type="submit" className="w-full" size="lg" loading={loading} disabled={!qrToken.trim()}>
                  <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Check In Tiket
                </Button>
              </form>
            </div>
          </div>

          {/* Result */}
          {result && (
            <div className="animate-in slide-up">
              {result.type === 'success' && successTicket ? (
                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <svg className="h-7 w-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-emerald-400">Check-in Berhasil!</h3>
                      <p className="text-sm text-emerald-400/80">{result.message}</p>
                    </div>
                  </div>

                  <div className="bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-lg p-4 space-y-3 text-sm">
                    {event && (
                      <div>
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block">Event</span>
                        <p className="text-[var(--text-primary)] font-semibold text-base">{event.title}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{event.location} • {event.event_date}</p>
                      </div>
                    )}
                    {ticketType && (
                      <div>
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block">Jenis Tiket</span>
                        <p className="text-[var(--text-primary)] font-medium">{ticketType.name}</p>
                      </div>
                    )}
                    {customer && (
                      <div>
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block">Pemilik Tiket</span>
                        <p className="text-[var(--text-primary)] font-medium">{customer.name} ({customer.email})</p>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[var(--border-primary)]">
                      <div>
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block">Kode Tiket</span>
                        <p className="text-[var(--text-primary)] font-mono font-semibold">{successTicket.ticket_code}</p>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block">Status</span>
                        <div className="mt-0.5">
                          <Badge variant={ticketStatusVariant(successTicket.status)}>
                            {statusLabel(successTicket.status)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    {successTicket.checked_in_at && (
                      <div>
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider block">Waktu Check-in</span>
                        <p className="text-[var(--text-primary)] font-medium">{formatDateTime(successTicket.checked_in_at)}</p>
                      </div>
                    )}
                  </div>

                  <Button className="w-full" variant="secondary" onClick={handleReset}>
                    Scan Tiket Berikutnya (Scan Again)
                  </Button>
                </div>
              ) : (
                <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                      <svg className="h-7 w-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-red-400">Check-in Gagal</h3>
                      <p className="text-sm text-red-300">{result.type === 'error' ? result.message : ''}</p>
                    </div>
                  </div>
                  <Button className="w-full" variant="secondary" onClick={handleReset}>
                    Coba Lagi (Scan Again)
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function GateCheckInPage() {
  return (
    <ProtectedRoute allowedRoles={['gate_staff']}>
      <CheckInContent />
    </ProtectedRoute>
  );
}
