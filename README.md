# Event Booking System - Backend API

A Node.js/Express backend for event booking with role-based access control and background job processing.

## Features

- Two user types: Event Organizers and Customers
- Event management: create, update, delete (organizers only)
- Event browsing: list and view details (public/authenticated)
- Ticket booking: with transaction safety
- Background jobs: booking confirmation and event notifications
- JWT authentication with bcryptjs password hashing
- Role-based access control

## Tech Stack

- Backend: Node.js, Express.js
- Database: PostgreSQL, Prisma ORM
- Authentication: JWT tokens, bcryptjs
- Job Queue: In-process async (non-blocking)

## Project Structure

```
event-booking/
├── src/
│   ├── controllers/         # Request handlers
│   ├── services/           # Business logic
│   ├── routes/             # API routes
│   ├── middlewares/        # Auth, role, error handling
│   ├── jobs/               # Background jobs
│   ├── lib/                # Prisma client
│   ├── utils/              # JWT utilities
│   └── app.js              # Express setup
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Auto-generated migrations
├── .env                    # Environment variables
└── package.json
```

## Setup

```bash
# Install dependencies
npm install

# Create .env file
DATABASE_URL="postgresql://user:password@localhost:5432/eventbooking"
JWT_SECRET="your-secret-key"
PORT=3000

# Run migrations
npx prisma migrate dev --name init

# Start server
nodemon src/app.js
```

## Database Schema

```
User (id, name, email, password, role)
  - Roles: ORGANIZER, CUSTOMER
  - 1:N -> Event (organizer)
  - 1:N -> Booking (customer)

Event (id, title, description, date, totalTickets, availableTickets, organizerId)
  - 1:N -> Booking

Booking (id, customerId, eventId, ticketsBooked)
  - Unique constraint: (customerId, eventId)
  - Cannot double-book same event
```

## API Endpoints

### Authentication
```
POST /auth/register      Register user
POST /auth/login         Login and get token
```

### Events (Public)
```
GET  /events             List all upcoming events
GET  /events/:id         Get event details
```

### Events (Organizer)
```
POST   /events           Create event
PUT    /events/:id       Update event
DELETE /events/:id       Delete event
```

### Bookings (Customer)
```
POST /bookings           Book tickets
GET  /bookings/my        View own bookings
```

### Bookings (Organizer)
```
GET /bookings/event/:eventId  View event bookings
```

## Authentication

All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

Roles are enforced via middleware. Organizers can only manage their own events.

## Background Jobs

**Job 1: Booking Confirmation**
- Triggered on successful ticket booking
- Logs: customer email, event title, ticket count, booking ID
- Console output: "Booking Confirmation Sent"

**Job 2: Event Update Notification**
- Triggered when event is updated
- Logs: number of customers notified with their emails
- Console output: "Notifying X users for [event title]"

Jobs run asynchronously without blocking the main request.

## Testing

1. Register as organizer and customer
2. Organizer creates an event
3. Customer books tickets (check console for confirmation)
4. Organizer updates event (check console for notifications)
5. View bookings from both perspectives

## Design Decisions

- Transactions for bookings ensure atomicity and prevent race conditions
- JWT tokens are stateless and scalable
- Role-based middleware for clean endpoint protection
- In-process job queue suitable for MVP; upgradeable to Bull/Redis
- Prisma ORM prevents SQL injection and simplifies queries
- Password hashing with bcryptjs (10 salt rounds)

## Error Handling

All errors are caught by asyncHandler middleware and returned as JSON:
```json
{
  "success": false,
  "message": "Error description"
}
```

## Future Enhancements

- Email integration (Nodemailer)
- External job queue (Bull + Redis)
- WebSocket real-time updates
- Payment gateway
- Advanced features (seat selection, promo codes, ratings)

## License

MIT
