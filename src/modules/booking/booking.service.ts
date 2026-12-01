import { bookingRepository } from "./booking.repository"
import type { BookingCreateData } from "./booking.schema"

export const bookingService = {
  async createBooking(data: BookingCreateData, userId: string) {
      const booking = await bookingRepository.createBooking()
      
  },
}