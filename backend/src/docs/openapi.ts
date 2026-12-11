export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Event Ticket Booking System API',
    version: '1.0.0',
    description:
      'RESTful API for managing events, user authentication, ticket bookings, and cancellations.',
  },
  servers: [
    {
      url: '/api',
      description: 'API base path',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['System'],
        responses: {
          '200': { description: 'Database connected' },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new user',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 6 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'User registered with JWT' },
          '409': { description: 'Email already exists' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate user and obtain JWT',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Authenticated with JWT' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/events': {
      get: {
        summary: 'List all upcoming events',
        tags: ['Events'],
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'List of upcoming events' } },
      },
      post: {
        summary: 'Create a new event (Admin only)',
        tags: ['Events'],
        security: [{ bearerAuth: [] }],
        responses: {
          '201': { description: 'Event created' },
          '403': { description: 'Admin access required' },
          '409': { description: 'Duplicate event code' },
        },
      },
    },
    '/events/search': {
      get: {
        summary: 'Search events by name, venue, category, date range, or price range',
        tags: ['Events'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'name', in: 'query', schema: { type: 'string' } },
          { name: 'venue', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
        ],
        responses: { '200': { description: 'Matching events' } },
      },
    },
    '/events/{id}': {
      put: {
        summary: 'Update an event (Admin only)',
        tags: ['Events'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Event updated' }, '404': { description: 'Not found' } },
      },
      delete: {
        summary: 'Delete an event (Admin only)',
        tags: ['Events'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Event deleted' }, '404': { description: 'Not found' } },
      },
    },
    '/events/{id}/book': {
      post: {
        summary: 'Book tickets for an event',
        tags: ['Bookings'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['tickets'],
                properties: { tickets: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Booking confirmed' },
          '400': { description: 'Invalid ticket count, insufficient seats, or past event' },
        },
      },
    },
    '/events/{id}/add-seats': {
      post: {
        summary: 'Add seats to an event (Admin only)',
        tags: ['Bookings'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['seats'],
                properties: { seats: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: { '200': { description: 'Seats added' } },
      },
    },
    '/bookings/me': {
      get: {
        summary: 'Get logged-in user bookings',
        tags: ['Bookings'],
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'List of user bookings' } },
      },
    },
    '/bookings/{id}/cancel': {
      post: {
        summary: 'Cancel a booking',
        tags: ['Bookings'],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Booking cancelled and seats restored' },
          '403': { description: 'Not booking owner' },
          '409': { description: 'Already cancelled' },
        },
      },
    },
  },
};
