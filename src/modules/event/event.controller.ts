import type {Request, Response} from 'express'
import {sendSuccess} from "../../utils/response";
import {eventService} from "./event.service";
import {currentUser} from "../../middleware/auth.middleware";
import type {EventQuery} from "./event.schema";

export const eventController = {
    async createEvent  (req:Request, res: Response): Promise<void>  {
        const event = await eventService.createEvent(req.body, currentUser(req).id)
        sendSuccess(res, 201, "Event created successfully", event)
    },

    async getAllEvent (req:Request<{}, {}, {}, EventQuery>, res: Response): Promise<void> {
        const event = await eventService.getAllEvent(req.query.search)
        sendSuccess(res, 200, "Events retrieved successfully", event)
    },

    async getEventById (req:Request<{id:string}>, res: Response): Promise<void> {
        const event = await eventService.getEventById(req.params.id)
        sendSuccess(res, 200, "Event retrieved successfully", event)
    },

    async updateEventById (req:Request<{id:string}>, res: Response): Promise<void> {
        const event = await eventService.updateEventById(req.params.id, req.body, currentUser(req).id)
        sendSuccess(res, 200, "Event updated successfully", event)
    },

    async deleteEventById (req:Request<{id:string}>, res: Response): Promise<void> {
        const event = await eventService.deleteEventById(req.params.id,  currentUser(req).id)
        sendSuccess(res, 200, "Event deleted successfully", event)
    },

}