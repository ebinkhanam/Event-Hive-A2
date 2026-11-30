import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticated, authorizer} from "../../middleware/auth.middleware";



export const eventRoutes: Router = Router()

eventRoutes.post("/create", authenticated, authorizer('organizer'), eventController.createEvent)
eventRoutes.get("/",  eventController.getAllEvent)
eventRoutes.get("/:id",  eventController.getEventById)