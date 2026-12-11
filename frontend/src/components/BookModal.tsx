import { useState } from 'react';
import { Minus, Plus, X, Ticket } from 'lucide-react';
import { EventItem } from '../types';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void>;
}

export function BookModal({ event, onClose, onConfirm }: BookModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const totalPrice = (event.price * tickets).toFixed(2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onConfirm(tickets);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-scale-in">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs text-indigo-400">{event.code}</span>
            <h2 id="book-modal-title" className="text-xl font-bold text-white">
              {event.name}
            </h2>
            <p className="mt-1 text-sm text-slate-400">{event.venue}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">Number of Tickets</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={tickets <= 1 || submitting}
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-lg font-bold text-white">{tickets}</span>
                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={tickets >= event.seatsAvailable || submitting}
                  onClick={() => setTickets((t) => Math.min(event.seatsAvailable, t + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {event.seatsAvailable} seats available
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            <span className="text-sm text-slate-300">Total Price</span>
            <span className="text-2xl font-extrabold text-white">${totalPrice}</span>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 disabled:opacity-50"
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
