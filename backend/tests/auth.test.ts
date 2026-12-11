import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { env } from '../src/config/env';

describe('Auth Endpoints & Middleware', () => {
  const app = createApp();

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user with USER role and returns 201', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(res.body.user.id).toBeDefined();
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.token).toBeDefined();
    });

    it('ignores role escalation in registration payload and defaults to USER', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Mallory',
        email: 'mallory@example.com',
        password: 'Password123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('USER');
    });

    it('rejects duplicate email with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toBeDefined();
      expect(res.body.error.message).toMatch(/already exists|already registered|in use/i);
    });

    it('rejects invalid email with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Bad Email',
        email: 'not-an-email',
        password: 'Password123!',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('rejects weak or missing password with 400', async () => {
      const weakRes = await request(app).post('/api/auth/register').send({
        name: 'Weak Pass',
        email: 'weak@example.com',
        password: '123',
      });
      expect(weakRes.status).toBe(400);
      expect(weakRes.body.error).toBeDefined();

      const missingRes = await request(app).post('/api/auth/register').send({
        name: 'No Pass',
        email: 'nopass@example.com',
      });
      expect(missingRes.status).toBe(400);
      expect(missingRes.body.error).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      const passwordHash = await bcrypt.hash('Secret123!', 10);
      await prisma.user.create({
        data: {
          name: 'Bob',
          email: 'bob@example.com',
          passwordHash,
          role: 'USER',
        },
      });
    });

    it('returns JWT and user info on valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'Secret123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Bob',
        email: 'bob@example.com',
        role: 'USER',
      });
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('rejects wrong password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
    });

    it('rejects unknown user with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Secret123!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('JWT & Role Middleware', () => {
    // Dynamically import middleware in test so RED phase fails cleanly until implemented
    it('rejects missing, malformed, and expired tokens, and allows valid tokens', async () => {
      const { authenticate, adminOnly } = await import('../src/middleware/auth.middleware');
      const testApp = express();
      testApp.get('/protected', authenticate, (req, res) => {
        res.json({ user: req.user });
      });
      testApp.get('/admin', authenticate, adminOnly, (_req, res) => {
        res.json({ ok: true });
      });

      // Missing token
      const missingRes = await request(testApp).get('/protected');
      expect(missingRes.status).toBe(401);

      // Malformed token
      const malformedRes = await request(testApp)
        .get('/protected')
        .set('Authorization', 'Bearer not.a.valid.jwt');
      expect(malformedRes.status).toBe(401);

      // Expired token
      const expiredToken = jwt.sign(
        { userId: 'u1', email: 'u1@example.com', role: 'USER' },
        env.jwtSecret,
        { expiresIn: -10 }
      );
      const expiredRes = await request(testApp)
        .get('/protected')
        .set('Authorization', `Bearer ${expiredToken}`);
      expect(expiredRes.status).toBe(401);

      // Valid USER token -> 200 on /protected, 403 on /admin
      const userToken = jwt.sign(
        { userId: 'u1', email: 'u1@example.com', role: 'USER' },
        env.jwtSecret,
        { expiresIn: '1h' }
      );
      const validRes = await request(testApp)
        .get('/protected')
        .set('Authorization', `Bearer ${userToken}`);
      expect(validRes.status).toBe(200);
      expect(validRes.body.user).toMatchObject({ userId: 'u1', role: 'USER' });

      const forbiddenRes = await request(testApp)
        .get('/admin')
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenRes.status).toBe(403);

      // Valid ADMIN token -> 200 on /admin
      const adminToken = jwt.sign(
        { userId: 'a1', email: 'a1@example.com', role: 'ADMIN' },
        env.jwtSecret,
        { expiresIn: '1h' }
      );
      const adminRes = await request(testApp)
        .get('/admin')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminRes.status).toBe(200);
    });
  });
});
