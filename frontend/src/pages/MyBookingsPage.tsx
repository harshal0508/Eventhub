import { useCallback, useEffect, useState } from 'react';
import { BookmarkX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../services/api';
import { BookingItem } from '../types';
import { BookingRow } from '../components/BookingRow';
import { useToast } from '../context/ToastContext';

export function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getMyBookings();
      setBookings(res.bookings);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await api.cancelBooking(bookingId);
      showToast('success', 'Booking cancelled and seats restored');
      await loadBookings();
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'Could not cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-400">
          View your ticket reservations and manage upcoming cancellations
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <BookmarkX className="h-10 w-10 text-slate-500" />
          <h3 className="mt-3 text-lg font-semibold text-white">No bookings yet</h3>
          <p className="mt-1 text-sm text-slate-400">
            Explore upcoming events and reserve your first tickets.
          </p>
          <Link
            to="/"
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
