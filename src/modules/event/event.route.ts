import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticated, authorizer} from "../../middleware/auth.middleware";
import {validateBody, validateQuery} from "../../middleware/validate.middleware";
import {eventCreateSchema, eventQuerySchema} from "./event.schema";



export const eventRoutes: Router = Router()

eventRoutes.post("/", authenticated, authorizer('organizer'), validateQuery(eventCreateSchema) , eventController.createEvent)
eventRoutes.get("/", eventController.getAllEvent)
eventRoutes.get("/:id",  eventController.getEventById)
eventRoutes.patch("/:id", authenticated, authorizer('organizer'), eventController.updateEventById)
eventRoutes.delete("/:id", authenticated, authorizer('organizer'), eventController.deleteEventById)