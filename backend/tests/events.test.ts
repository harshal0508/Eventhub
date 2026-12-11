import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { env } from '../src/config/env';

describe('Events CRUD & Search Endpoints', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;

  const futureDate = (daysFromNow: number) =>
    new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const admin = await prisma.user.create({
      data: { name: 'Admin', email: 'admin@test.com', passwordHash, role: 'ADMIN' },
    });
    const user = await prisma.user.create({
      data: { name: 'User', email: 'user@test.com', passwordHash, role: 'USER' },
    });

    adminToken = jwt.sign({ userId: admin.id, email: admin.email, role: 'ADMIN' }, env.jwtSecret, {
      expiresIn: '1h',
    });
    userToken = jwt.sign({ userId: user.id, email: user.email, role: 'USER' }, env.jwtSecret, {
      expiresIn: '1h',
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/events', () => {
    const validPayload = {
      code: 'EVT-001',
      name: 'Rock Night Live',
      venue: 'Madison Square Garden',
      category: 'concert',
      startsAt: futureDate(10),
      price: 75,
      seatsAvailable: 200,
    };

    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/events').send(validPayload);
      expect(res.status).toBe(401);
    });

    it('rejects non-admin users with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validPayload);
      expect(res.status).toBe(403);
    });

    it('creates an event when requested by admin', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        code: 'EVT-001',
        name: 'Rock Night Live',
        venue: 'Madison Square Garden',
        category: 'concert',
        price: 75,
        seatsAvailable: 200,
      });
      expect(res.body.event.id).toBeDefined();
    });

    it('rejects duplicate event code with 409 and clear error message', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload, name: 'Different Name' });

      expect(res.status).toBe(409);
      expect(res.body.error.message).toMatch(/code/i);
    });

    it('rejects invalid input with 400', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validPayload, price: -10, seatsAvailable: -5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/events', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('returns only upcoming events ordered by startsAt', async () => {
      await prisma.event.createMany({
        data: [
          {
            code: 'PAST-1',
            name: 'Past Show',
            venue: 'Old Hall',
            category: 'theatre',
            startsAt: new Date(pastDate(2)),
            price: 40,
            seatsAvailable: 50,
          },
          {
            code: 'FUT-2',
            name: 'Future Later',
            venue: 'Arena B',
            category: 'sports',
            startsAt: new Date(futureDate(20)),
            price: 60,
            seatsAvailable: 100,
          },
          {
            code: 'FUT-1',
            name: 'Future Soon',
            venue: 'Arena A',
            category: 'concert',
            startsAt: new Date(futureDate(5)),
            price: 50,
            seatsAvailable: 80,
          },
        ],
      });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].code).toBe('FUT-1');
      expect(res.body.events[1].code).toBe('FUT-2');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            code: 'SRCH-1',
            name: 'Jazz Evening',
            venue: 'Blue Note Club',
            category: 'concert',
            startsAt: new Date(futureDate(5)),
            price: 50,
            seatsAvailable: 100,
          },
          {
            code: 'SRCH-2',
            name: 'Tech Summit 2027',
            venue: 'Convention Center',
            category: 'conference',
            startsAt: new Date(futureDate(15)),
            price: 150,
            seatsAvailable: 300,
          },
          {
            code: 'SRCH-3',
            name: 'Championship Finals',
            venue: 'National Stadium',
            category: 'sports',
            startsAt: new Date(futureDate(30)),
            price: 100,
            seatsAvailable: 500,
          },
        ],
      });
    });

    it('filters by name, venue, category, date range, price range, and combined filters', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=jazz')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].code).toBe('SRCH-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=stadium')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].code).toBe('SRCH-3');

      const byCategory = await request(app)
        .get('/api/events/search?category=conference')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].code).toBe('SRCH-2');

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=60&maxPrice=120')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].code).toBe('SRCH-3');

      const byDate = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(futureDate(10))}&endDate=${encodeURIComponent(
            futureDate(20)
          )}`
        )
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body.events).toHaveLength(1);
      expect(byDate.body.events[0].code).toBe('SRCH-2');

      const empty = await request(app)
        .get('/api/events/search?name=nonexistent-event-xyz')
        .set('Authorization', `Bearer ${userToken}`);
      expect(empty.status).toBe(200);
      expect(empty.body.events).toEqual([]);

      const byQueryCity = await request(app)
        .get('/api/events/search?q=blue%20note')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byQueryCity.status).toBe(200);
      expect(byQueryCity.body.events).toHaveLength(1);
      expect(byQueryCity.body.events[0].code).toBe('SRCH-1');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    it('updates an event for admin, rejects duplicate code, and handles 404 / 403', async () => {
      const evt1 = await prisma.event.create({
        data: {
          code: 'UPD-1',
          name: 'Original Show',
          venue: 'Venue 1',
          category: 'theatre',
          startsAt: new Date(futureDate(7)),
          price: 45,
          seatsAvailable: 60,
        },
      });
      await prisma.event.create({
        data: {
          code: 'UPD-2',
          name: 'Other Show',
          venue: 'Venue 2',
          category: 'concert',
          startsAt: new Date(futureDate(9)),
          price: 55,
          seatsAvailable: 90,
        },
      });

      // User forbidden
      const forbiddenRes = await request(app)
        .put(`/api/events/${evt1.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' });
      expect(forbiddenRes.status).toBe(403);

      // Duplicate code rejected
      const dupRes = await request(app)
        .put(`/api/events/${evt1.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ code: 'UPD-2' });
      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.message).toMatch(/code/i);

      // Valid update (including keeping its own code)
      const okRes = await request(app)
        .put(`/api/events/${evt1.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ code: 'UPD-1', name: 'Updated Show', price: 55 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.event.name).toBe('Updated Show');
      expect(okRes.body.event.price).toBe(55);

      // Unknown id -> 404
      const notFoundRes = await request(app)
        .put('/api/events/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Ghost' });
      expect(notFoundRes.status).toBe(404);
    });

    it('deletes an event for admin and returns 404 for unknown id', async () => {
      const evt = await prisma.event.create({
        data: {
          code: 'DEL-1',
          name: 'Delete Me',
          venue: 'Hall',
          category: 'theatre',
          startsAt: new Date(futureDate(5)),
          price: 30,
          seatsAvailable: 20,
        },
      });

      const forbiddenRes = await request(app)
        .delete(`/api/events/${evt.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenRes.status).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${evt.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const notFoundRes = await request(app)
        .delete(`/api/events/${evt.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(notFoundRes.status).toBe(404);
    });
  });
});
