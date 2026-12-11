import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Armchair } from 'lucide-react';
import { api, ApiError } from '../services/api';
import { EventItem } from '../types';
import { useToast } from '../context/ToastContext';

interface EventFormState {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: string;
  seatsAvailable: string;
}

const emptyForm: EventFormState = {
  code: '',
  name: '',
  venue: '',
  category: 'concert',
  startsAt: '',
  price: '',
  seatsAvailable: '',
};

function toLocalDatetimeInput(iso: string): string {
  const d = new Date(iso);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function AdminPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getUpcomingEvents();
      setEvents(res.events);
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category,
        startsAt: new Date(form.startsAt).toISOString(),
        price: Number(form.price),
        seatsAvailable: Number(form.seatsAvailable),
      };

      if (editingId) {
        await api.updateEvent(editingId, payload);
        showToast('success', 'Event updated successfully');
      } else {
        await api.createEvent(payload);
        showToast('success', 'Event created successfully');
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadEvents();
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (evt: EventItem) => {
    setEditingId(evt.id);
    setForm({
      code: evt.code,
      name: evt.name,
      venue: evt.venue,
      category: evt.category,
      startsAt: toLocalDatetimeInput(evt.startsAt),
      price: String(evt.price),
      seatsAvailable: String(evt.seatsAvailable),
    });
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await api.deleteEvent(id);
      showToast('success', `Deleted "${name}"`);
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      await loadEvents();
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'Delete failed');
    }
  };

  const handleAddSeats = async (id: string, seats: number) => {
    try {
      await api.addSeats(id, seats);
      showToast('success', `Added ${seats} seats`);
      await loadEvents();
    } catch (err) {
      showToast('error', err instanceof ApiError ? err.message : 'Could not add seats');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Event Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create, edit, delete events, and top up seat inventory
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1"
        >
          <h2 className="text-lg font-extrabold text-slate-900">
            {editingId ? 'Update Event' : 'Create New Event'}
          </h2>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Event Code</label>
              <input
                required
                type="text"
                placeholder="EVT-2026"
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Name</label>
              <input
                required
                type="text"
                placeholder="Summer Music Fest"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Venue</label>
              <input
                required
                type="text"
                placeholder="Central Arena"
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Date &amp; Time</label>
              <input
                required
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Price ($)</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Seats</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.seatsAvailable}
                  onChange={(e) => setForm((f) => ({ ...f, seatsAvailable: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Event'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Events List */}
        <div className="space-y-3 lg:col-span-2">
          {loading ? (
            <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No upcoming events yet. Create one on the left.
            </div>
          ) : (
            events.map((evt) => (
              <div
                key={evt.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 font-mono text-xs font-bold text-orange-700">
                      {evt.code}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600">
                      {evt.category}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-extrabold text-slate-900">{evt.name}</h3>
                  <p className="text-xs text-slate-500">
                    {evt.venue} · {new Date(evt.startsAt).toLocaleString()} ·{' '}
                    <span className="font-semibold text-slate-800">${evt.price}</span> ·{' '}
                    <span className="font-bold text-emerald-600">
                      {evt.seatsAvailable} seats left
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddSeats(evt.id, 25)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Armchair className="h-3.5 w-3.5" />
                    <span>+25 Seats</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(evt)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(evt.id, evt.name)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
