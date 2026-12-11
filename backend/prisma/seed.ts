import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin.eventhub@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
  const adminName = process.env.ADMIN_NAME || 'System Admin';

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: 'ADMIN' },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
    },
  });

  const sampleEvents = [
    {
      code: 'EVT-CON-01',
      name: 'Neon Horizon World Tour',
      venue: 'Madison Square Garden, New York',
      category: 'concert',
      startsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      price: 120,
      seatsAvailable: 250,
    },
    {
      code: 'EVT-CON-02',
      name: 'Midnight Jazz & Soul Sessions',
      venue: 'Blue Note Jazz Club, Chicago',
      category: 'concert',
      startsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      price: 65,
      seatsAvailable: 18,
    },
    {
      code: 'EVT-CON-03',
      name: 'Echoes of Indie Rock Festival',
      venue: 'Red Rocks Amphitheatre, Colorado',
      category: 'concert',
      startsAt: new Date(Date.now() + 26 * 24 * 60 * 60 * 1000),
      price: 145,
      seatsAvailable: 0,
    },
    {
      code: 'EVT-CONF-01',
      name: 'Cloud & AI Architecture Summit',
      venue: 'Moscone Center, San Francisco',
      category: 'conference',
      startsAt: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      price: 299,
      seatsAvailable: 400,
    },
    {
      code: 'EVT-CONF-02',
      name: 'Full-Stack Craft & TDD Conf',
      venue: 'Austin Convention Center, Austin',
      category: 'conference',
      startsAt: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      price: 199,
      seatsAvailable: 8,
    },
    {
      code: 'EVT-SPT-01',
      name: 'Premier League Championship Final',
      venue: 'Wembley Stadium, London',
      category: 'sports',
      startsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      price: 175,
      seatsAvailable: 500,
    },
    {
      code: 'EVT-SPT-02',
      name: 'Grand Slam Night Finals',
      venue: 'Arthur Ashe Stadium, New York',
      category: 'sports',
      startsAt: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
      price: 210,
      seatsAvailable: 32,
    },
    {
      code: 'EVT-THT-01',
      name: 'The Phantom Symphony',
      venue: 'Royal Opera House, London',
      category: 'theatre',
      startsAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      price: 95,
      seatsAvailable: 120,
    },
    {
      code: 'EVT-THT-02',
      name: 'Hamlet: Modern Adaptation',
      venue: 'National Theatre, London',
      category: 'theatre',
      startsAt: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000),
      price: 75,
      seatsAvailable: 6,
    },
  ];

  for (const evt of sampleEvents) {
    await prisma.event.upsert({
      where: { code: evt.code },
      update: {},
      create: evt,
    });
  }

  console.log(`Seeded admin (${adminEmail}) and ${sampleEvents.length} sample events.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
