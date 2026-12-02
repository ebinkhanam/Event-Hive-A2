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

export interface UserBookingRow {
  id: string
  tickets_booked: number
  total_price: string
  status: string
  created_at: Date
  event_id: string
  event_title: string
  event_date: Date
  event_location: string
}

export interface BookingWithEventRow extends BookingData {
    event_date: Date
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


  async findByAttendeeId(attendeeId: string): Promise<UserBookingRow[]> {
    const result = await pool.query<UserBookingRow>(`
      SELECT 
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      e.id        AS event_id,
      e.title     AS event_title,
      e.date      AS event_date,
      e.location  AS event_location

      FROM bookings b JOIN events e 
      ON e.id = b.event_id

      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
      `, [attendeeId])
    return result.rows 
  },

  async findByBookingID(id: string): Promise<BookingWithEventRow | null>{
    const result = await pool.query<BookingWithEventRow>(`
      SELECT b.*, e.date AS event_date
      FROM bookings b JOIN events e 
      ON e.id = b.event_id
      WHERE b.id = $1
      `, [id])
  return result.rows[0] ?? null  
  },

  async cancelBooking(id: string): Promise<BookingData> {
      const result = await pool.query<BookingData>(`
          UPDATE bookings
          SET status = 'cancelled', updated_at = NOW()
          WHERE id = $1
          RETURNING *
      `, [id])
  
      const booking = result.rows[0]
      if (!booking) {
          throw new AppError("Booking not found", 404)
      }
      return booking
  },


  async restoreSeats(eventId: string, tickets: number): Promise<void> {
      await pool.query(`
          UPDATE events
          SET available_seats = LEAST(available_seats + $1, total_seats),
              updated_at = NOW()
          WHERE id = $2
      `, [tickets, eventId])
  }

}  
