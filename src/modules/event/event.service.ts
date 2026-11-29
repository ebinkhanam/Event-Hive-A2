import {eventRepository} from "./event.repository";
import type {EventCreateData} from "./event.schema";


export const eventService = {
    async createEvent(data: EventCreateData, userId: string) {
        const existingUser = await eventRepository()
    }
}