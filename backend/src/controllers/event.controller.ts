import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/event.service';
import {
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validators/event.validator';

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = createEventSchema.parse(req.body);
    const event = await eventService.createEvent(input);
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function listUpcomingEvents(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const events = await eventService.listUpcomingEvents();
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function searchEvents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = searchEventsSchema.parse(req.query);
    const events = await eventService.searchEvents(query);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = updateEventSchema.parse(req.body);
    const event = await eventService.updateEvent(String(req.params.id), input);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await eventService.deleteEvent(String(req.params.id));
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
}
