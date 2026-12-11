import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { env } from '../src/config/env';

describe('Booking & Seat Management Endpoints', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let userId: string;
  let otherUserId: string;

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const admin = await prisma.user.create({
      data: { name: 'Admin', email: 'admin@book.com', passwordHash, role: 'ADMIN' },
    });
    const user = await prisma.user.create({
      data: { name: 'Alice', email: 'alice@book.com', passwordHash, role: 'USER' },
    });
    const other = await prisma.user.create({
      data: { name: 'Bob', email: 'bob@book.com', passwordHash, role: 'USER' },
    });

    userId = user.id;
    otherUserId = other.id;

    adminToken = jwt.sign({ userId: admin.id, email: admin.email, role: 'ADMIN' }, env.jwtSecret, {
      expiresIn: '1h',
    });
    userToken = jwt.sign({ userId: user.id, email: user.email, role: 'USER' }, env.jwtSecret, {
      expiresIn: '1h',
    });
    otherUserToken = jwt.sign(
      { userId: other.id, email: other.email, role: 'USER' },
      env.jwtSecret,
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/events/:id/book', () => {
    it('rejects invalid ticket counts (0, -1, 1.5, "2", null, missing) with 400 and leaves seats unchanged', async () => {
      const event = await prisma.event.create({
        data: {
          code: 'BK-VAL',
          name: 'Validation Show',
          venue: 'Main Hall',
          category: 'concert',
          startsAt: futureDate(5),
          price: 50,
          seatsAvailable: 10,
        },
      });

      const invalidPayloads = [
        { tickets: 0 },
        { tickets: -1 },
        { tickets: 1.5 },
        { tickets: '2' },
        { tickets: null },
        {},
      ];

      for (const payload of invalidPayloads) {
        const res = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send(payload);
        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
      }

      const refreshed = await prisma.event.findUnique({ where: { id: event.id } });
      expect(refreshed?.seatsAvailable).toBe(10);
    });

    it('rejects booking when tickets exceed seats available and leaves seats unchanged', async () => {
      const event = await prisma.event.create({
        data: {
          code: 'BK-CAP',
          name: 'Limited Show',
          venue: 'Small Hall',
          category: 'theatre',
          startsAt: futureDate(5),
          price: 40,
          seatsAvailable: 3,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toMatch(/seats|available|enough/i);

      const refreshed = await prisma.event.findUnique({ where: { id: event.id } });
      expect(refreshed?.seatsAvailable).toBe(3);
    });

    it('rejects booking of past events with 400', async () => {
      const pastEvent = await prisma.event.create({
        data: {
          code: 'BK-PAST',
          name: 'Yesterday Concert',
          venue: 'Arena',
          category: 'concert',
          startsAt: pastDate(1),
          price: 60,
          seatsAvailable: 20,
        },
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toMatch(/past|started/i);
    });

    it('creates a confirmed booking with price snapshot and decrements seatsAvailable', async () => {
      const event = await prisma.event.create({
        data: {
          code: 'BK-OK',
          name: 'Symphony Night',
          venue: 'Opera House',
          category: 'concert',
          startsAt: futureDate(10),
          price: 80,
          seatsAvailable: 25,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        userId,
        eventId: event.id,
        tickets: 3,
        totalPrice: 240,
        status: 'CONFIRMED',
      });
      expect(res.body.booking.bookedAt).toBeDefined();

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(22);

      // Price snapshot: updating event price later must not alter existing booking's totalPrice
      await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 150 });

      const bookingInDb = await prisma.booking.findUnique({
        where: { id: res.body.booking.id },
      });
      expect(bookingInDb?.totalPrice).toBe(240);
    });

    it('prevents overselling under concurrent booking requests', async () => {
      const event = await prisma.event.create({
        data: {
          code: 'BK-RACE',
          name: 'Hot Ticket',
          venue: 'Club',
          category: 'concert',
          startsAt: futureDate(7),
          price: 100,
          seatsAvailable: 5,
        },
      });

      // Fire 5 parallel requests each requesting 3 tickets (15 total requested for 5 seats)
      const requests = Array.from({ length: 5 }, () =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 3 })
      );

      const responses = await Promise.all(requests);
      const successes = responses.filter((r) => r.status === 201);
      const failures = responses.filter((r) => r.status === 400);

      expect(successes).toHaveLength(1);
      expect(failures).toHaveLength(4);

      const refreshed = await prisma.event.findUnique({ where: { id: event.id } });
      expect(refreshed?.seatsAvailable).toBe(2);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats and rejects non-admin and invalid counts', async () => {
      const event = await prisma.event.create({
        data: {
          code: 'SEATS-1',
          name: 'Expandable Conf',
          venue: 'Expo Center',
          category: 'conference',
          startsAt: futureDate(12),
          price: 120,
          seatsAvailable: 10,
        },
      });

      const forbiddenRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });
      expect(forbiddenRes.status).toBe(403);

      const badRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badRes.status).toBe(400);

      const okRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.event.seatsAvailable).toBe(60);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the logged-in user bookings', async () => {
      const event = await prisma.event.create({
        data: {
          code: 'ME-1',
          name: 'User Bookings Show',
          venue: 'Hall A',
          category: 'theatre',
          startsAt: futureDate(8),
          price: 35,
          seatsAvailable: 50,
        },
      });

      await prisma.booking.create({
        data: {
          userId,
          eventId: event.id,
          tickets: 2,
          totalPrice: 70,
          status: 'CONFIRMED',
        },
      });
      await prisma.booking.create({
        data: {
          userId: otherUserId,
          eventId: event.id,
          tickets: 1,
          totalPrice: 35,
          status: 'CONFIRMED',
        },
      });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0].userId).toBe(userId);
      expect(res.body.bookings[0].event).toBeDefined();
      expect(res.body.bookings[0].event.code).toBe('ME-1');
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('enforces ownership, prevents cancelling after start, restores seats, and blocks double cancel', async () => {
      const futureEvent = await prisma.event.create({
        data: {
          code: 'CAN-1',
          name: 'Cancellable Event',
          venue: 'Arena',
          category: 'sports',
          startsAt: futureDate(6),
          price: 50,
          seatsAvailable: 10,
        },
      });

      const bookRes = await request(app)
        .post(`/api/events/${futureEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      expect(bookRes.status).toBe(201);
      const bookingId = bookRes.body.booking.id;

      // Another user cannot cancel -> 403
      const otherCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(otherCancel.status).toBe(403);

      // Owner cancels -> 200, status CANCELLED, seats restored
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('CANCELLED');

      const eventAfterCancel = await prisma.event.findUnique({ where: { id: futureEvent.id } });
      expect(eventAfterCancel?.seatsAvailable).toBe(10);

      // Double cancel -> 409, seats NOT restored twice
      const doubleCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(doubleCancel.status).toBe(409);

      const eventAfterDouble = await prisma.event.findUnique({ where: { id: futureEvent.id } });
      expect(eventAfterDouble?.seatsAvailable).toBe(10);

      // Cannot cancel after event has started
      const startedEvent = await prisma.event.create({
        data: {
          code: 'CAN-PAST',
          name: 'Started Event',
          venue: 'Arena',
          category: 'sports',
          startsAt: pastDate(1),
          price: 50,
          seatsAvailable: 10,
        },
      });
      const startedBooking = await prisma.booking.create({
        data: {
          userId,
          eventId: startedEvent.id,
          tickets: 2,
          totalPrice: 100,
          status: 'CONFIRMED',
        },
      });

      const lateCancel = await request(app)
        .post(`/api/bookings/${startedBooking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(lateCancel.status).toBe(400);
    });
  });
});
