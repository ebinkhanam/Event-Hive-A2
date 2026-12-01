import { pool } from "../../config/db"
import { AppError } from "../../utils/appError"

export interface CreateBookingData {
  event_id: string,
  attendee_id: string,
  tickets_booked: number,
  total_price: number
}

export interface BookingData {
  id: string,
  event_id: string,
  attendee_id: string,
  tickets_booked: number,
  total_price: string,
  status: string,
  created_at: Date,
  updated_at: Date
}

export interface EventBooking {
  id: string,
  date: Date,
  available_seats: number,
  price: string,
  organizer_id: string
}


export const bookingRepository = {
  async findEventById(id: string): Promise<EventBooking | null> {
    const result = await pool.query<EventBooking>(`
      SELECT id, date, available_seats, price, organizer_id
      FROM events WHERE id = $1
      `, [id])

    return result.rows[0] ?? null
  },

  async decrementSeats(eventId: string, tickets: number): Promise<boolean> {
    const result = await pool.query(`
      UPDATE events
      SET available_seats = available_seats - $1, updated_at = NOW()
      WHERE id = $2 AND available_seats >= $1
      `, [tickets, eventId])

    return (result.rowCount ?? 0) > 0
  },

  async createBooking(data: CreateBookingData): Promise<BookingData> {
    const result = await pool.query<BookingData>(`
      INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, 'confirmed', NOW(), NOW())
      RETURNING *
      `, [data.event_id, data.attendee_id, data.tickets_booked, data.total_price])

    const booking = result.rows[0]
    if (!booking) {
      throw new AppError("Failed to create booking", 500)
    }

    return booking
  },
}
