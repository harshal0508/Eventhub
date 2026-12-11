import { BookingItem, EventItem, User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errObj = data?.error;
    throw new ApiError(
      res.status,
      errObj?.code || 'REQUEST_FAILED',
      errObj?.message || 'Something went wrong'
    );
  }

  return data as T;
}

export interface SearchFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getUpcomingEvents: () => request<{ events: EventItem[] }>('/events'),

  searchEvents: (filters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== '') params.set(k, v);
    });
    const qs = params.toString();
    return request<{ events: EventItem[] }>(qs ? `/events/search?${qs}` : '/events');
  },

  createEvent: (body: Omit<EventItem, 'id'>) =>
    request<{ event: EventItem }>('/events', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateEvent: (id: string, body: Partial<Omit<EventItem, 'id'>>) =>
    request<{ event: EventItem }>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  deleteEvent: (id: string) =>
    request<{ message: string }>(`/events/${id}`, {
      method: 'DELETE',
    }),

  addSeats: (id: string, seats: number) =>
    request<{ event: EventItem }>(`/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats }),
    }),

  bookTickets: (id: string, tickets: number) =>
    request<{ booking: BookingItem }>(`/events/${id}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }),

  getMyBookings: () => request<{ bookings: BookingItem[] }>('/bookings/me'),

  cancelBooking: (id: string) =>
    request<{ booking: BookingItem }>(`/bookings/${id}/cancel`, {
      method: 'POST',
    }),
};
