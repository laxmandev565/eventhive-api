import { pool } from "../../config/db.js";
import { AppError } from "../../utils/app-error.js";

interface CreateBookingData {
  event_id: number;
  tickets_booked: number;
}

export const createBooking = async (
  data: CreateBookingData,
  attendeeId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find and lock event
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [data.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    // 2. Prevent organizer from booking own event
    if (event.organizer_id === attendeeId) {
      throw new AppError("You cannot book your own event", 403);
    }

    // 3. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("Cannot book an event that has already passed", 400);
    }

    // 4. Check available seats
    if (event.available_seats < data.tickets_booked) {
      throw new AppError("Insufficient available seats for this event", 400);
    }

    // 5. Calculate total price in PostgreSQL
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES (
        $1,
        $2,
        $3,
        (SELECT price * $3::INTEGER FROM events WHERE id = $1),
        'confirmed'
      )
      RETURNING *`,
      [data.event_id, attendeeId, data.tickets_booked]
    );

    // 6. Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [data.tickets_booked, data.event_id]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getUserBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [userId]
  );

  return result.rows;
};

export const cancelBooking = async (
  bookingId: number,
  userId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find booking and lock related rows
    const bookingResult = await client.query(
      `SELECT
        b.*,
        e.date AS event_date
       FROM bookings b
       INNER JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE OF b, e`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    // 2. Check booking ownership
    if (booking.attendee_id !== userId) {
      throw new AppError("You are not allowed to cancel this booking", 403);
    }

    // 3. Check booking status
    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 409);
    }

    // 4. Check event date
    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw new AppError("Cannot cancel booking after the event has started", 400);
    }

    // 5. Restore available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    // 6. Update booking status
    const updateResult = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};