import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { BookingItem } from '../types';

interface BookingRowProps {
  booking: BookingItem;
  onCancel: (bookingId: string) => void;
  cancellingId: string | null;
}

export function BookingRow({ booking, onCancel, cancellingId }: BookingRowProps) {
  const hasStarted = new Date(booking.event.startsAt).getTime() <= Date.now();
  const canCancel = booking.status === 'CONFIRMED' && !hasStarted;
  const isCancelling = cancellingId === booking.id;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-md sm:flex-row sm:items-center">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              booking.status === 'CONFIRMED'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-slate-700/50 text-slate-400 border border-slate-700'
            }`}
          >
            {booking.status}
          </span>
          <span className="font-mono text-xs text-slate-400">{booking.event.code}</span>
        </div>

        <h3 className="text-lg font-bold text-white">{booking.event.name}</h3>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-slate-400" />
            {booking.event.venue}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            {new Date(booking.event.startsAt).toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Ticket className="h-4 w-4 text-slate-400" />
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Booked on {new Date(booking.bookedAt).toLocaleString()}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-slate-800 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-400">Total Paid</p>
          <p className="text-xl font-extrabold text-white">${booking.totalPrice.toFixed(2)}</p>
        </div>

        {canCancel && (
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => onCancel(booking.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            <span>{isCancelling ? 'Cancelling...' : 'Cancel Booking'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
