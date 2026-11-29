import {Router} from "express";
import {eventController} from "./event.controller";
import {authenticated} from "../../middleware/auth.middleware";



export const eventRoutes: Router = Router()

eventRoutes.post("/create", authenticated, eventController.createEvent)
eventRoutes.get("/",  eventController.getAllEvent)