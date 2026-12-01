import { bookingRepository } from "./booking.repository"
import type { BookingCreateData } from "./booking.schema"
import { AppError } from "../../utils/appError"

export const bookingService = {
  async createBooking(data: BookingCreateData, userId: string) {
    const event = await bookingRepository.findEventById(data.event_id)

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



    
    const seatsUpdated = await bookingRepository.decrementSeats(
      data.event_id,
      data.tickets_booked
    )

    if (!seatsUpdated) {
      throw new AppError("Insufficient available seats for this event", 400)
    }

    return bookingRepository.createBooking({
      event_id: data.event_id,
      attendee_id: userId,
      tickets_booked: data.tickets_booked,
      total_price,
    })
  },
}
