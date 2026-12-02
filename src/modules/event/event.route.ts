import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticated, authorizer} from "../../middleware/auth.middleware";
import {validateBody, validateParams, validateQuery} from "../../middleware/validate.middleware";
import {eventCreateSchema, eventIdParamSchema, eventQuerySchema, updateEventSchema} from "./event.schema";



export const eventRoutes: Router = Router()

eventRoutes.post("/", authenticated, authorizer('organizer'), validateBody(eventCreateSchema), eventController.createEvent)
eventRoutes.get("/", validateQuery(eventQuerySchema) , eventController.getAllEvent)
eventRoutes.get("/:id", validateParams(eventIdParamSchema) ,eventController.getEventById)
eventRoutes.patch("/:id", authenticated, authorizer('organizer'), validateBody(updateEventSchema),validateParams(eventIdParamSchema) , eventController.updateEventById)
eventRoutes.delete("/:id", authenticated, authorizer('organizer'), validateParams(eventIdParamSchema), eventController.deleteEventById)