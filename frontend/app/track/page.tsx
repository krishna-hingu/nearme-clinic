'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { fetchBookingByReference } from '@/lib/api';
import { PublicBookingTracking } from '@/types';

const REFERENCE_REGEX = /^NMC-[0-9A-F]{4}-[0-9A-F]{4}$/i;
const STORAGE_KEY = 'nearme_last_booking_ref';

const STATUS_INFO: Record<string, { label: string; colour: string; description: string }> = {
  requested: {
    label: 'Requested',
    colour: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'Your booking request has been submitted. The clinic will verify availability and contact you.',
  },
  accepted: {
    label: 'Confirmed',
    colour: 'bg-green-100 text-green-800 border-green-200',
    description: 'Your appointment has been confirmed by the clinic.',
  },
  rejected: {
    label: 'Rejected',
    colour: 'bg-red-100 text-red-800 border-red-200',
    description: 'This appointment request could not be accommodated. Please try booking a different date or clinic.',
  },
  cancelled: {
    label: 'Cancelled',
    colour: 'bg-gray-100 text-gray-700 border-gray-200',
    description: 'This appointment has been cancelled.',
  },
  completed: {
    label: 'Completed',
    colour: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Your appointment has been completed. Thank you for visiting.',
  },
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

function TrackPageContent() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [input, setInput] = useState(initialRef.toUpperCase());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<PublicBookingTracking | null>(null);
  const [loadedFromStorage, setLoadedFromStorage] = useState(false);

  const handleLookup = useCallback(async (ref?: string) => {
    const reference = (ref ?? input).trim().toUpperCase();
    setError('');
    setBooking(null);

    if (!reference) {
      setError('Please enter a booking reference.');
      return;
    }

    if (!REFERENCE_REGEX.test(reference)) {
      setError('Please enter a valid booking reference in the format NMC-XXXX-XXXX.');
      return;
    }

    setLoading(true);
    try {
      // Always fetch latest status directly from backend API
      const result = await fetchBookingByReference(reference);
      setBooking(result.data);

      // Persist reference in URL so refreshing (F5) preserves tracking info
      if (typeof window !== 'undefined') {
        const newUrl = `${window.location.pathname}?ref=${encodeURIComponent(reference)}`;
        window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);

        // Persist only non-sensitive reference token in browser storage
        try {
          localStorage.setItem(STORAGE_KEY, reference);
        } catch {
          // Ignore private browsing storage quota issues
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Booking not found.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [input]);

  // Initial load: prefer URL query param, then fallback to stored reference
  useEffect(() => {
    if (initialRef && REFERENCE_REGEX.test(initialRef)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleLookup(initialRef.toUpperCase());
    } else if (!initialRef && typeof window !== 'undefined') {
      try {
        const storedRef = localStorage.getItem(STORAGE_KEY);
        if (storedRef && REFERENCE_REGEX.test(storedRef)) {
          setInput(storedRef);
          setLoadedFromStorage(true);
          handleLookup(storedRef);
        }
      } catch {
        // Ignore storage access error
      }
    }
  }, [initialRef, handleLookup]);

  const handleClear = () => {
    setInput('');
    setBooking(null);
    setError('');
    setLoadedFromStorage(false);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
        window.history.replaceState({}, '', window.location.pathname);
      } catch {}
    }
  };

  const statusInfo = booking ? (STATUS_INFO[booking.status] ?? STATUS_INFO.requested) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page header */}
      <div className="bg-[#0A1F44] text-white py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Track Your Appointment</h1>
          <p className="text-white/70 text-sm">
            Enter your booking reference to check the live status of your appointment request.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Reference input */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <label className="block text-sm font-medium text-gray-700" htmlFor="bookingRef">
              Booking Reference
            </label>
            {(booking || input) && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-gray-400 hover:text-gray-600 underline"
              >
                Clear reference
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <input
              id="bookingRef"
              type="text"
              className="input flex-1 font-mono uppercase tracking-widest"
              placeholder="NMC-XXXX-XXXX"
              value={input}
              maxLength={12}
              onChange={e => {
                setInput(e.target.value.toUpperCase());
                setError('');
                setBooking(null);
                setLoadedFromStorage(false);
              }}
              onKeyDown={e => { if (e.key === 'Enter') handleLookup(); }}
              aria-describedby={error ? 'ref-error' : undefined}
            />
            <button
              type="button"
              onClick={() => handleLookup()}
              disabled={loading}
              className="btn-primary px-6 whitespace-nowrap"
            >
              {loading ? 'Checking…' : 'Track'}
            </button>
          </div>

          {loadedFromStorage && booking && (
            <p className="text-xs text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-3 py-1.5 flex items-center justify-between">
              <span>Showing your recent booking request saved in this browser.</span>
            </p>
          )}

          {error && (
            <p id="ref-error" className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {/* Booking result card */}
        {booking && statusInfo && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-gray-400 font-mono">{booking.bookingReference}</p>
                <h2 className="text-lg font-bold text-[#0A1F44] mt-0.5">{booking.clinicName}</h2>
              </div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.colour}`}>
                {statusInfo.label}
              </span>
            </div>

            <p className="text-sm text-gray-600 bg-gray-50 border border-gray-100 rounded-lg px-4 py-3">
              {statusInfo.description}
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Service</span>
                <span className="font-medium text-gray-800">{booking.service}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Preferred Date</span>
                <span className="font-medium text-gray-800">{formatDate(booking.appointmentDate)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500">Request Submitted</span>
                <span className="font-medium text-gray-800">{formatDate(booking.createdAt)}</span>
              </div>
            </div>

            <Link href="/" className="btn-secondary w-full text-center block">
              ← Find More Clinics
            </Link>
          </div>
        )}

        {/* Help text */}
        {!booking && !error && (
          <p className="text-center text-sm text-gray-400">
            Your booking reference is in the format <span className="font-mono font-semibold">NMC-XXXX-XXXX</span>. It was shown on your booking confirmation screen.
          </p>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading…</p>
      </div>
    }>
      <TrackPageContent />
    </Suspense>
  );
}
