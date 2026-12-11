import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { BookingItem } from '../types';

interface BookingRowProps {
  booking: BookingItem;
  onCancel: (bookingId: string) => void;
  cancellingId: string | null;
}

export function BookingRow({ booking, onCancel, cancellingId }: BookingRowProps) {
  const startDate = new Date(booking.event.startsAt);
  const hasStarted = startDate.getTime() <= Date.now();
  const canCancel = booking.status === 'CONFIRMED' && !hasStarted;
  const isCancelling = cancellingId === booking.id;

  const month = startDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const day = startDate.getDate();

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:flex-row">
      {/* Left Date Stub */}
      <div
        className={`flex flex-row items-center justify-between gap-2 px-5 py-4 sm:w-28 sm:flex-col sm:justify-center sm:border-r sm:border-dashed sm:border-slate-200 ${
          booking.status === 'CONFIRMED' ? 'bg-orange-50/70' : 'bg-slate-50'
        }`}
      >
        <div className="text-center">
          <p className="text-xs font-extrabold tracking-wider text-orange-600">{month}</p>
          <p className="text-2xl font-extrabold leading-none text-slate-900">{day}</p>
        </div>
        <span className="font-mono text-[11px] font-semibold text-slate-500">
          {booking.event.code}
        </span>
      </div>

      {/* Main Ticket Details */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                booking.status === 'CONFIRMED'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'
              }`}
            >
              {booking.status}
            </span>
            <span className="text-xs text-slate-400">
              Booked {new Date(booking.bookedAt).toLocaleDateString()}
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-slate-900">{booking.event.name}</h3>

          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              {booking.event.venue}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-slate-400" />
              {startDate.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <Ticket className="h-4 w-4 text-orange-500" />
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Paid
            </p>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900">
              ${booking.totalPrice.toFixed(2)}
            </p>
          </div>

          {canCancel && (
            <button
              type="button"
              disabled={isCancelling}
              onClick={() => onCancel(booking.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" />
              <span>{isCancelling ? 'Cancelling...' : 'Cancel Booking'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
