import { Router } from "express";
import { authenticated } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

export const bookingRoutes: Router = Router()

bookingRoutes.post("/", authenticated, bookingController.createBooking)