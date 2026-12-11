import { useCallback, useEffect, useState } from 'react';
import { BookmarkX, Ticket } from 'lucide-react';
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
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Tickets</h1>
          <p className="mt-1 text-sm text-slate-500">
            Your confirmed reservations and cancellation history
          </p>
        </div>
        {!loading && bookings.length > 0 && (
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
            <Ticket className="h-3.5 w-3.5 text-orange-500" />
            {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
          </span>
        )}
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <BookmarkX className="h-11 w-11 text-slate-400" />
          <h3 className="mt-3 text-lg font-bold text-slate-900">No tickets yet</h3>
          <p className="mt-1 text-sm text-slate-500">
            Explore upcoming events and reserve your first seats.
          </p>
          <Link
            to="/"
            className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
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
