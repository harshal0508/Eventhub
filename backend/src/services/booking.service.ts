import { AppError } from '../errors/AppError';
import { bookingRepository, BookingRepository } from '../repositories/booking.repository';
import { eventRepository, EventRepository } from '../repositories/event.repository';

export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository
  ) {}

  async bookTickets(userId: string, eventId: string, tickets: number) {
    return this.bookings.bookWithAtomicSeatDecrement(userId, eventId, tickets);
  }

  async addSeats(eventId: string, seats: number) {
    const existing = await this.events.findById(eventId);
    if (!existing) {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    }
    return this.events.addSeats(eventId, seats);
  }

  async getMyBookings(userId: string) {
    return this.bookings.findByUserId(userId);
  }

  async cancelBooking(bookingId: string, userId: string) {
    return this.bookings.cancelWithAtomicSeatRestore(bookingId, userId);
  }
}

export const bookingService = new BookingService(bookingRepository, eventRepository);
