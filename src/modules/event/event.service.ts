import {eventRepository} from "./event.repository";
import type {EventCreateData} from "./event.schema";


export const eventService = {
    async createEvent(data: EventCreateData, userId: string) {
        const event = await eventRepository.createEvent({...data, organizer_id:userId})
        return {
            id: event?.id,
            title: event?.title,
            description: event?.description,
            category: event?.category,
            date: event?.date,
            location: event?.location,
            total_seats: event?.total_seats,
            available_seats: event?.available_seats,
            price: Number(event?.price).toFixed(2),
            organizer_id: event?.organizer_id,
            created_at: event?.created_at,
            updated_at: event?.updated_at
        }
    },


    async getAllEvent(search?: string) {
         return await eventRepository.getAllEvent(search || undefined)
    },


    async getEventById(id: string) {
        const eventOrganizer =  await eventRepository.findByIdWithOrganizer(id)
        return {
            id: eventOrganizer?.id,
            title: eventOrganizer?.title,
            description: eventOrganizer?.description,
            category: eventOrganizer?.category,
            date: eventOrganizer?.date,
            location: eventOrganizer?.location,
            total_seats: eventOrganizer?.total_seats,
            available_seats: eventOrganizer?.available_seats,
            price: Number(eventOrganizer?.price).toFixed(2),
            organizer_id: eventOrganizer?.organizer_id,
            organizer: {
            id: eventOrganizer?.organizer_id ,
            name: eventOrganizer?.organizer_user_name,
            email: eventOrganizer?.organizer_user_email
        },
            created_at: eventOrganizer?.created_at,
            updated_at: eventOrganizer?.updated_at
        }
    },
}