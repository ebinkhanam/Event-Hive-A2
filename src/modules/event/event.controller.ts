import type {Request, Response} from 'express'
import {sendSuccess} from "../../utils/response";
import {eventService} from "./event.service";
import {currentUser} from "../../middleware/auth.middleware";

export const eventController = {
    async createEvent  (req:Request, res: Response): Promise<void>  {
        const event = await eventService.createEvent(req.body, currentUser(req).id)
        sendSuccess(res, 201, "Event created successfully", event)
    },

    async getAllEvent (req:Request, res: Response): Promise<void> {
        const event = await eventService.getAllEvent()
        sendSuccess(res, 200, "Events retrieved successfully", event)
    }
}