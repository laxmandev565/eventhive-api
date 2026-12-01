import { pool } from "../../config/db.js";
import { AppError } from "../../utils/app-error.js";

interface CreateEventData {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

interface UpdateEventData {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export const createEvent = async (
  data: CreateEventData,
  organizerId: number
) => {
  const result = await pool.query(
    `INSERT INTO events (
      title, description, category, date, location,
      total_seats, available_seats, price, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ]
  );

  return result.rows[0];
};

export const getAllEvents = async (search?: string) => {
  const result = await pool.query(
    `SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      e.created_at,
      e.updated_at
    FROM events e
    WHERE (
      $1::text IS NULL
      OR e.title ILIKE '%' || $1 || '%'
      OR e.description ILIKE '%' || $1 || '%'
    )
    ORDER BY e.created_at DESC`,
    [search?.trim() || null]
  );

  return result.rows;
};

export const getSingleEvent = async (eventId: number) => {
  const result = await pool.query(
    `SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      e.created_at,
      e.updated_at,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1`,
    [eventId]
  );

  if (result.rows.length === 0) {
    throw new AppError("Event not found", 404);
  }

  return result.rows[0];
};

export const updateEvent = async (
  eventId: number,
  organizerId: number,
  data: UpdateEventData
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== organizerId) {
      throw new AppError("You are not allowed to update this event", 403);
    }

    const confirmedResult = await client.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );

    const confirmedSold = confirmedResult.rows[0].sold;

    const newTotalSeats = data.total_seats ?? event.total_seats;

    if (newTotalSeats < confirmedSold) {
      throw new AppError(
        "Total seats cannot be less than confirmed tickets sold",
        400
      );
    }

    const newAvailableSeats = newTotalSeats - confirmedSold;

    const fields: Record<string, unknown> = {
      title: data.title,
      description: data.description,
      category: data.category,
      date: data.date,
      location: data.location,
      price: data.price,
    };

    const values: unknown[] = [];
    const setClauses: string[] = [];

    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        values.push(value);
        setClauses.push(`${key} = $${values.length}`);
      }
    }

    if (data.total_seats !== undefined) {
      values.push(newTotalSeats);
      setClauses.push(`total_seats = $${values.length}`);

      values.push(newAvailableSeats);
      setClauses.push(`available_seats = $${values.length}`);
    }

    values.push(eventId);

    const updateResult = await client.query(
      `UPDATE events
       SET ${setClauses.join(", ")},
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $${values.length}
       RETURNING *`,
      values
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

export const deleteEvent = async (
  eventId: number,
  organizerId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== organizerId) {
      throw new AppError("You are not allowed to delete this event", 403);
    }

    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [eventId]
    );

    if (bookingResult.rows.length > 0) {
      throw new AppError(
        "Cannot delete event with confirmed bookings",
        400
      );
    }

    await client.query(
      "DELETE FROM events WHERE id = $1",
      [eventId]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};