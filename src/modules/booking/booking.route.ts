import { Router } from "express";
import { authenticated } from "../../middleware/auth.middleware";

export const bookingRoutes: Router = Router()

bookingRoutes.post("/", authenticated, bookingController.createBooking)