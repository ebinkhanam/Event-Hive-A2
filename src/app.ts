import express, {type Application} from "express";
import {globalErrorHandler} from "./middleware/error.middleware";
import {authRoutes} from "./modules/auth/auth.route";
import {eventRoutes} from "./modules/event/event.route";
import { bookingRoutes } from "./modules/booking/booking.route";

export const app: Application = express();

app.use(express.json())

app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/events", eventRoutes)
app.use("/api/v1/bookings", bookingRoutes)

app.get("/", (_req, res) => {
  res.json({
      message: "This is Root Route"
    });
});

app.use(globalErrorHandler);
