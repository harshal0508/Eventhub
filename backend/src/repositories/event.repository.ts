import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

export class EventRepository {
  async findById(id: string) {
    return prisma.event.findUnique({ where: { id } });
  }

  async findByCode(code: string) {
    return prisma.event.findUnique({ where: { code } });
  }

  async create(data: CreateEventInput) {
    return prisma.event.create({ data });
  }

  async findUpcoming() {
    return prisma.event.findMany({
      where: {
        startsAt: { gt: new Date() },
      },
      orderBy: { startsAt: 'asc' },
    });
  }

  async search(query: SearchEventsQuery) {
    const where: Prisma.EventWhereInput = {};

    if (query.q) {
      where.OR = [
        { name: { contains: query.q, mode: 'insensitive' } },
        { venue: { contains: query.q, mode: 'insensitive' } },
        { category: { contains: query.q, mode: 'insensitive' } },
      ];
    }
    if (query.name) {
      where.name = { contains: query.name, mode: 'insensitive' };
    }
    if (query.venue) {
      where.venue = { contains: query.venue, mode: 'insensitive' };
    }
    if (query.category) {
      where.category = { equals: query.category, mode: 'insensitive' };
    }
    if (query.startDate || query.endDate) {
      where.startsAt = {
        ...(query.startDate ? { gte: query.startDate } : {}),
        ...(query.endDate ? { lte: query.endDate } : {}),
      };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    return prisma.event.findMany({
      where,
      orderBy: { startsAt: 'asc' },
    });
  }

  async update(id: string, data: UpdateEventInput) {
    return prisma.event.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.event.delete({ where: { id } });
  }

  async addSeats(id: string, seats: number) {
    return prisma.event.update({
      where: { id },
      data: {
        seatsAvailable: { increment: seats },
      },
    });
  }
}

export const eventRepository = new EventRepository();
