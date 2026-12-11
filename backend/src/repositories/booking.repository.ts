import { prisma } from '../lib/prisma';
import { AppError } from '../errors/AppError';

export class BookingRepository {
  async bookWithAtomicSeatDecrement(userId: string, eventId: string, tickets: number) {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
      }

      if (event.startsAt <= new Date()) {
        throw new AppError(
          400,
          'EVENT_STARTED',
          'Cannot book tickets for a past or already started event'
        );
      }

      // Atomic conditional update prevents overselling under concurrent requests
      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
        },
        data: {
          seatsAvailable: { decrement: tickets },
        },
      });

      if (updated.count === 0) {
        throw new AppError(400, 'INSUFFICIENT_SEATS', 'Not enough seats available');
      }

      const totalPrice = Number((event.price * tickets).toFixed(2));

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: 'CONFIRMED',
        },
        include: {
          event: true,
        },
      });
    });
  }

  async findByUserId(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async cancelWithAtomicSeatRestore(bookingId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!booking) {
        throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
      }

      if (booking.userId !== userId) {
        throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own bookings');
      }

      if (booking.event.startsAt <= new Date()) {
        throw new AppError(
          400,
          'EVENT_STARTED',
          'Cannot cancel a booking after the event has started'
        );
      }

      // Guard on status=CONFIRMED inside transaction to prevent double-cancellation
      const cancelled = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: 'CONFIRMED',
        },
        data: {
          status: 'CANCELLED',
        },
      });

      if (cancelled.count === 0) {
        throw new AppError(409, 'ALREADY_CANCELLED', 'Booking is already cancelled');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: {
          seatsAvailable: { increment: booking.tickets },
        },
      });

      return tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });
    });
  }
}

export const bookingRepository = new BookingRepository();
