import { AppError } from '../errors/AppError';
import { eventRepository, EventRepository } from '../repositories/event.repository';
import {
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

export class EventService {
  constructor(private readonly events: EventRepository) {}

  async createEvent(input: CreateEventInput) {
    const existing = await this.events.findByCode(input.code);
    if (existing) {
      throw new AppError(409, 'DUPLICATE_EVENT_CODE', `Event code '${input.code}' already exists`);
    }
    return this.events.create(input);
  }

  async listUpcomingEvents() {
    return this.events.findUpcoming();
  }

  async searchEvents(query: SearchEventsQuery) {
    return this.events.search(query);
  }

  async updateEvent(id: string, input: UpdateEventInput) {
    const existing = await this.events.findById(id);
    if (!existing) {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    }

    if (input.code && input.code !== existing.code) {
      const conflict = await this.events.findByCode(input.code);
      if (conflict) {
        throw new AppError(
          409,
          'DUPLICATE_EVENT_CODE',
          `Event code '${input.code}' already exists`
        );
      }
    }

    return this.events.update(id, input);
  }

  async deleteEvent(id: string) {
    const existing = await this.events.findById(id);
    if (!existing) {
      throw new AppError(404, 'EVENT_NOT_FOUND', 'Event not found');
    }
    await this.events.delete(id);
  }
}

export const eventService = new EventService(eventRepository);
