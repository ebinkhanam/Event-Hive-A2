import { bookingRepository } from "./booking.repository"
import type { BookingCreateData } from "./booking.schema"
import { withTransaction } from "../../config/db"
import { eventRepository } from "../event/event.repository"
import { AppError } from "../../utils/appError"

export const bookingService = {
  async createBooking(data: BookingCreateData, userId: string) {
    return withTransaction(async (client) => {
      const event = await eventRepository.lockById(client, data.event_id)

      if (!event) {
        throw new AppError("Event not found", 404)
      }

      if (event.organizer_id === userId) {
        throw new AppError("Organizers cannot book their own events", 403)
      }

      if (event.date.getTime() <= Date.now()) {
        throw new AppError("Event has already passed", 400)
      }

      if (event.available_seats < data.tickets_booked) {
        throw new AppError("Insufficient available seats for this event", 400)
      }

      const total_price = Number((Number(event.price) * data.tickets_booked).toFixed(2))
      const seatsUpdated = await bookingRepository.decrementSeats(client, event.id, data.tickets_booked)
      if (!seatsUpdated) {
        throw new AppError("Insufficient available seats for this event", 400)
      }

      return bookingRepository.createBooking(client, {
        event_id: event.id,
        attendee_id: userId,
        tickets_booked: data.tickets_booked,
        total_price,
      })
    })
  },


  async getUserBookings(userId: string) {
    const rows = await bookingRepository.findByAttendeeId(userId)

    const event = rows.map((row) => ({
      id: row.id,
      event: {
        id: row.event_id,
        title: row.event_title,
        date: row.event_date,
        location: row.event_location,
      },
         tickets_booked: row.tickets_booked,
         total_price: row.total_price,
         status: row.status,
         created_at: row.created_at,
    }))

    return event
  },


  async cancelBooking(id: string, userId: string) {
    return withTransaction(async (client) => {
      // Lock the event first, then read the booking's latest status after any wait.
      const event = await bookingRepository.lockEventForBooking(client, id)
      if (!event) {
        throw new AppError("Booking not found", 404)
      }

      const booking = await bookingRepository.lockBookingById(client, id)
      if (!booking) {
        throw new AppError("Booking not found", 404)
      }

      if (booking.attendee_id !== userId) {
        throw new AppError("booking belongs to another user", 403)
      }

      if (booking.status === "cancelled") {
        throw new AppError("Booking is already cancelled", 409)
      }

      if (event.date.getTime() <= Date.now()) {
        throw new AppError("Event has already passed", 400)
      }

      const cancelled = await bookingRepository.cancelBooking(client, id)
      await bookingRepository.restoreSeats(client, event.id, booking.tickets_booked)
      return cancelled
    })
  },
}
