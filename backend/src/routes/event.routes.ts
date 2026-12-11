import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
} from '../controllers/event.controller';
import { addSeats, bookTickets } from '../controllers/booking.controller';
import { adminOnly, authenticate } from '../middleware/auth.middleware';

const router = Router();

// All /api/events routes require authentication
router.use(authenticate);

// Register /search before /:id so it is never shadowed
router.get('/search', searchEvents);
router.get('/', listUpcomingEvents);
router.post('/', adminOnly, createEvent);
router.put('/:id', adminOnly, updateEvent);
router.delete('/:id', adminOnly, deleteEvent);
router.post('/:id/book', bookTickets);
router.post('/:id/add-seats', adminOnly, addSeats);

export default router;
