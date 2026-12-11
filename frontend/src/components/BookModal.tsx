import { useMemo, useState } from 'react';
import { Minus, Plus, X, Ticket, Calendar, MapPin } from 'lucide-react';
import { EventItem } from '../types';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void>;
}

interface SeatCell {
  id: string;
  available: boolean;
}

const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEATS_PER_ROW = 8;

export function BookModal({ event, onClose, onConfirm }: BookModalProps) {
  // Build a deterministic BookMyShow-style venue blueprint capped at 48 visual seats
  const { rows, availableIds } = useMemo(() => {
    const visibleAvailable = Math.min(event.seatsAvailable, ROW_LABELS.length * SEATS_PER_ROW);
    const totalSeats = Math.max(visibleAvailable, 24);
    const rowCount = Math.min(ROW_LABELS.length, Math.ceil(totalSeats / SEATS_PER_ROW));
    const soldCount = Math.max(0, rowCount * SEATS_PER_ROW - visibleAvailable);

    const builtRows: { label: string; seats: SeatCell[] }[] = [];
    const avail: string[] = [];
    let remainingSold = soldCount;

    for (let r = 0; r < rowCount; r++) {
      const label = ROW_LABELS[r];
      const seats: SeatCell[] = [];
      for (let c = 1; c <= SEATS_PER_ROW; c++) {
        const id = `${label}${c}`;
        const isSold = remainingSold > 0;
        if (isSold) remainingSold--;
        else avail.push(id);
        seats.push({ id, available: !isSold });
      }
      builtRows.push({ label, seats });
    }

    return { rows: builtRows, availableIds: avail };
  }, [event.seatsAvailable]);

  const [selectedSeats, setSelectedSeats] = useState<string[]>(() =>
    availableIds.length > 0 ? [availableIds[0]] : []
  );
  const [submitting, setSubmitting] = useState(false);

  const tickets = selectedSeats.length;
  const totalPrice = (event.price * tickets).toFixed(2);

  const toggleSeat = (seatId: string) => {
    if (submitting) return;
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.length > 1 ? prev.filter((s) => s !== seatId) : prev;
      }
      if (prev.length >= event.seatsAvailable) return prev;
      return [...prev, seatId];
    });
  };

  const handleStep = (delta: 1 | -1) => {
    if (delta === -1) {
      setSelectedSeats((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    } else {
      setSelectedSeats((prev) => {
        if (prev.length >= event.seatsAvailable) return prev;
        const nextSeat = availableIds.find((id) => !prev.includes(id));
        return nextSeat ? [...prev, nextSeat] : prev;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tickets < 1) return;
    setSubmitting(true);
    try {
      await onConfirm(tickets);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-slate-100 bg-slate-50/90 px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-md bg-orange-100 px-2 py-0.5 font-mono text-xs font-bold text-orange-700">
                {event.code}
              </span>
              <h2 id="book-modal-title" className="mt-1.5 text-xl font-extrabold text-slate-900">
                {event.name}
              </h2>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {event.venue}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(event.startsAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {/* Venue Stage Blueprint */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-4 flex flex-col items-center">
              <div className="h-2.5 w-3/4 rounded-t-full bg-gradient-to-r from-orange-400 via-rose-500 to-indigo-500 opacity-80 shadow-sm" />
              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">
                Stage / Main Screen
              </span>
            </div>

            <div className="space-y-2">
              {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-center gap-1.5">
                  <span className="w-5 text-xs font-bold text-slate-400">{row.label}</span>
                  <div className="flex items-center gap-1.5">
                    {row.seats.slice(0, 4).map((seat) => {
                      const isSelected = selectedSeats.includes(seat.id);
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          disabled={!seat.available || submitting}
                          onClick={() => toggleSeat(seat.id)}
                          aria-label={`Seat ${seat.id}`}
                          aria-pressed={isSelected}
                          className={`h-8 w-8 rounded-lg text-[11px] font-bold transition-all ${
                            !seat.available
                              ? 'cursor-not-allowed bg-slate-200 text-slate-400'
                              : isSelected
                                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 scale-105'
                                : 'border border-emerald-500/60 bg-white text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {seat.id}
                        </button>
                      );
                    })}
                    {/* Center Aisle */}
                    <div className="w-4" />
                    {row.seats.slice(4).map((seat) => {
                      const isSelected = selectedSeats.includes(seat.id);
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          disabled={!seat.available || submitting}
                          onClick={() => toggleSeat(seat.id)}
                          aria-label={`Seat ${seat.id}`}
                          aria-pressed={isSelected}
                          className={`h-8 w-8 rounded-lg text-[11px] font-bold transition-all ${
                            !seat.available
                              ? 'cursor-not-allowed bg-slate-200 text-slate-400'
                              : isSelected
                                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 scale-105'
                                : 'border border-emerald-500/60 bg-white text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {seat.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center justify-center gap-5 border-t border-slate-200/80 pt-3 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded border border-emerald-500/60 bg-white" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-emerald-600" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-slate-200" />
                Sold
              </span>
            </div>
          </div>

          {/* Quick Ticket Stepper & Selected Seats Summary */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Selected Seats ({event.seatsAvailable} available)
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                {selectedSeats.join(', ')}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={tickets <= 1 || submitting}
                onClick={() => handleStep(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center text-base font-extrabold tabular-nums text-slate-900">
                {tickets}
              </span>
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={tickets >= event.seatsAvailable || submitting}
                onClick={() => handleStep(1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Total & Actions */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                {tickets} × ${event.price.toFixed(2)}
              </p>
              <p className="text-sm font-bold text-slate-800">Total Amount</p>
            </div>
            <span className="text-2xl font-extrabold tabular-nums text-slate-900">
              ${totalPrice}
            </span>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/20 hover:bg-orange-500 disabled:opacity-50"
            >
              <Ticket className="h-4 w-4" />
              <span>{submitting ? 'Booking...' : 'Confirm Booking'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
