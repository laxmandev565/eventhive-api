# EventHive – Event & Ticket Booking Platform API

EventHive is a RESTful API for managing events and ticket bookings. It supports attendee and organizer roles, event management, secure authentication, and ticket booking with seat availability management.

## Features

- User registration and login
- JWT-based authentication
- Role-based authorization (Attendee and Organizer)
- Create, view, search, update, and delete events
- Book tickets for events
- View personal booking history
- Cancel bookings and restore available seats
- PostgreSQL database with transactional operations
- Input validation and centralized error handling
- Parameterized SQL queries to prevent SQL injection

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- Neon Database
- JWT
- bcrypt
- Zod

## Project Structure

```text
eventhive-api/
├── src/
│   ├── config/
│   ├── middleware/
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/laxmandev565/eventhive-api.git
```

Navigate to the project directory:

```bash
cd eventhive-api
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your actual credentials.

**Never commit your `.env` file to GitHub.**

## Run Locally

Development:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Production:

```bash
npm start
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api/v1
```

Live Deployment URL: https://eventhive-api-ashy.vercel.app/


### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Login user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events` | Create an event |
| GET | `/events` | Get all events |
| GET | `/events?search=keyword` | Search events |
| GET | `/events/:id` | Get event details |
| PATCH | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an event |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings` | Book event tickets |
| GET | `/bookings` | Get user's bookings |
| PATCH | `/bookings/:id/cancel` | Cancel a booking |

## Authentication

Protected endpoints require a JWT token in the Authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Supported roles:

- `attendee`
- `organizer`

## Database

The project uses PostgreSQL with three main tables:

- `users`
- `events`
- `bookings`

All database operations use parameterized SQL queries.

Booking creation and cancellation use database transactions to maintain seat availability consistency.

## Error Handling

The API uses standard HTTP status codes, including:

- `200` – OK
- `201` – Created
- `400` – Bad Request
- `401` – Unauthorized
- `403` – Forbidden
- `404` – Not Found
- `409` – Conflict
- `500` – Internal Server Error

## License

This project was developed for educational purposes.



Interview Question link 1 : https://youtu.be/sYivgTZKfxk?si=NObJrJv7Bu8Lkabk
Interview Question link 2 :https://youtu.be/aJNnjf5p_tY?si=KbVAm2m4D-q0eZa-