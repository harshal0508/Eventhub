import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { EventCard } from '../components/EventCard';
import { BookModal } from '../components/BookModal';
import { BookingRow } from '../components/BookingRow';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AuthContext } from '../context/AuthContext';
import { BookingItem, EventItem, User } from '../types';

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const makeAuthValue = (user: User | null = null) => ({
  user,
  token: user ? 'fake-jwt' : null,
  loading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
});

describe('EventCard Book Button States', () => {
  const baseEvent: EventItem = {
    id: 'evt-1',
    code: 'EVT-101',
    name: 'Rock Concert',
    venue: 'Arena',
    category: 'concert',
    startsAt: futureIso,
    price: 75,
    seatsAvailable: 12,
  };

  it('enables Book button when upcoming and seats > 0', () => {
    render(<EventCard event={baseEvent} onBook={vi.fn()} />);
    const btn = screen.getByRole('button', { name: /book/i });
    expect(btn).toBeEnabled();
  });

  it('disables Book button when sold out (seatsAvailable === 0)', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />);
    const btn = screen.getByRole('button', { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    render(<EventCard event={{ ...baseEvent, startsAt: pastIso }} onBook={vi.fn()} />);
    const btn = screen.getByRole('button', { name: /started/i });
    expect(btn).toBeDisabled();
  });
});

describe('BookModal Ticket Selector Bounds', () => {
  it('enforces min 1 and max seatsAvailable and calculates total price', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const event: EventItem = {
      id: 'evt-2',
      code: 'EVT-102',
      name: 'Jazz Night',
      venue: 'Blue Note',
      category: 'concert',
      startsAt: futureIso,
      price: 50,
      seatsAvailable: 3,
    };

    render(<BookModal event={event} onClose={vi.fn()} onConfirm={onConfirm} />);

    const decBtn = screen.getByRole('button', { name: /decrease tickets/i });
    const incBtn = screen.getByRole('button', { name: /increase tickets/i });

    expect(decBtn).toBeDisabled();
    await user.click(incBtn);
    await user.click(incBtn);
    expect(incBtn).toBeDisabled(); // capped at 3

    expect(screen.getByText(/\$150\.00/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(3));
  });

  it('allows clicking seats directly on the venue blueprint to select and deselect', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const event: EventItem = {
      id: 'evt-3',
      code: 'EVT-103',
      name: 'Blueprint Concert',
      venue: 'Grand Hall',
      category: 'concert',
      startsAt: futureIso,
      price: 40,
      seatsAvailable: 24,
    };

    render(<BookModal event={event} onClose={vi.fn()} onConfirm={onConfirm} />);

    // First available seat (A1) is pre-selected; click A2 and A3 on the blueprint
    await user.click(screen.getByRole('button', { name: 'Seat A2' }));
    await user.click(screen.getByRole('button', { name: 'Seat A3' }));

    expect(screen.getByText(/\$120\.00/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(3));
  });
});

describe('BookingRow Cancel Button Visibility', () => {
  const baseBooking: BookingItem = {
    id: 'bk-1',
    userId: 'u-1',
    eventId: 'evt-1',
    tickets: 2,
    totalPrice: 150,
    bookedAt: new Date().toISOString(),
    status: 'CONFIRMED',
    event: {
      id: 'evt-1',
      code: 'EVT-101',
      name: 'Rock Concert',
      venue: 'Arena',
      category: 'concert',
      startsAt: futureIso,
      price: 75,
      seatsAvailable: 10,
    },
  };

  it('shows Cancel button for confirmed upcoming booking', () => {
    render(<BookingRow booking={baseBooking} onCancel={vi.fn()} cancellingId={null} />);
    expect(screen.getByRole('button', { name: /cancel booking/i })).toBeInTheDocument();
  });

  it('hides Cancel button for already cancelled booking', () => {
    render(
      <BookingRow
        booking={{ ...baseBooking, status: 'CANCELLED' }}
        onCancel={vi.fn()}
        cancellingId={null}
      />
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('hides Cancel button for past event booking', () => {
    render(
      <BookingRow
        booking={{ ...baseBooking, event: { ...baseBooking.event, startsAt: pastIso } }}
        onCancel={vi.fn()}
        cancellingId={null}
      />
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});

describe('Auth Form Validation & Route Guards', () => {
  it('validates LoginPage email and password before submitting', async () => {
    const user = userEvent.setup();
    const auth = makeAuthValue(null);
    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(auth.login).not.toHaveBeenCalled();
    expect(screen.getByText(/valid email/i)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Enter your mail address'), 'user@yahoo.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(auth.login).not.toHaveBeenCalled();
    expect(screen.getByText(/@gmail\.com/i)).toBeInTheDocument();
  });

  it('validates RegisterPage password length before submitting', async () => {
    const user = userEvent.setup();
    const auth = makeAuthValue(null);
    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await user.type(screen.getByLabelText(/full name/i), 'Alice');
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(auth.register).not.toHaveBeenCalled();
    expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument();
  });

  it('blocks non-admin user from admin-only ProtectedRoute', () => {
    const auth = makeAuthValue({
      id: 'u-1',
      name: 'Regular User',
      email: 'user@example.com',
      role: 'USER',
    });

    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter>
          <ProtectedRoute adminOnly>
            <div>Admin Secret Panel</div>
          </ProtectedRoute>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.queryByText('Admin Secret Panel')).not.toBeInTheDocument();
  });
});
