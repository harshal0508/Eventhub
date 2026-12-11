import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service';
import { addSeatsSchema, bookTicketsSchema } from '../validators/booking.validator';

export async function bookTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { tickets } = bookTicketsSchema.parse(req.body);
    const booking = await bookingService.bookTickets(
      req.user!.userId,
      String(req.params.id),
      tickets
    );
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { seats } = addSeatsSchema.parse(req.body);
    const event = await bookingService.addSeats(String(req.params.id), seats);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bookings = await bookingService.getMyBookings(req.user!.userId);
    res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const booking = await bookingService.cancelBooking(
      String(req.params.id),
      req.user!.userId
    );
    res.status(200).json({ booking });
  } catch (err) {
    next(err);
  }
}
