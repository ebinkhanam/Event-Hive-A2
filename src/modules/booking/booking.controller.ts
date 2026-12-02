import type { Request, Response } from 'express'
import { sendSuccess } from '../../utils/response'
import { bookingService } from './booking.service'
import { currentUser } from '../../middleware/auth.middleware'


export const bookingController = {
  async createBooking  (req:Request, res: Response): Promise<void>  {
      const booking = await bookingService.createBooking(req.body, currentUser(req).id)
      sendSuccess(res, 201, "Tickets booked successfully", booking)
  },

  async getUserBookings  (req:Request, res: Response): Promise<void>  {
      const booking = await bookingService.getUserBookings(currentUser(req).id)
      sendSuccess(res, 200, "Bookings retrieved successfully", booking)
  },

  async cancelBooking(req: Request<{id: string}>, res: Response): Promise<void> {
      const booking = await bookingService.cancelBooking(req.params.id, currentUser(req).id)
      sendSuccess(res, 200, "Booking cancelled successfully", booking)
  }
}