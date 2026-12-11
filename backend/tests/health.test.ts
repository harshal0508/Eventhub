import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/lib/prisma';

describe('Health Check', () => {
  const app = createApp();

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 200 and confirms PostgreSQL connection', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });
});
