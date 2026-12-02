import { Router } from "express";
import { authenticated } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";
import { validateBody, validateParams } from "../../middleware/validate.middleware";
import { bookingCreateSchema, bookingIdSchema } from "./booking.schema";

export const bookingRoutes: Router = Router()

bookingRoutes.post("/", authenticated,validateBody(bookingCreateSchema) , bookingController.createBooking)
bookingRoutes.get("/", authenticated, bookingController.getUserBookings)
bookingRoutes.patch("/:id/cancel", authenticated, validateParams(bookingIdSchema), bookingController.cancelBooking)