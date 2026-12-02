import {eventRepository, type EventUpdateFields} from "./event.repository";
import type {EventCreateData, UpdateEventData} from "./event.schema";
import {AppError} from "../../utils/appError";
import { ne } from "zod/v4/locales";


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

    async updateEventById(id: string, data: UpdateEventData, userId: string){
        const event = await eventRepository.getEventById(id)
        if (!event){
            throw new AppError("event not found", 404)
        }

        if (event.organizer_id !== userId){
            throw new AppError("not the owner", 403)
        }

        if (Object.keys(data).length === 0) {
            throw new AppError("At least one field is required", 400)
        }

      const updates: EventUpdateFields = { ...data }
      
      if (data.total_seats !== undefined) {
        const sold = await eventRepository.countConfirmedTickets(id)

        const newAvailable = data.total_seats - sold

        if (newAvailable < 0) {
          throw new AppError(
                         `Cannot reduce total seats below already sold tickets (${sold})`,
                         400
                     )
        }

        updates.available_seats = newAvailable
      }

        const updatedEvent = await eventRepository.updateEvent(id, updates)
        if (!updatedEvent){
            throw new AppError("event not found", 404)
        }

        return updatedEvent
    },

    async deleteEventById(id: string,  userId: string){
        const event = await eventRepository.getEventById(id)
        if (!event){
            throw new AppError("event not found", 404)
        }

        if (event.organizer_id !== userId){
            throw new AppError("not the owner", 403)
        }

      const soldTickets = await eventRepository.countConfirmedTickets(id)
      if (soldTickets > 0) {
        throw new AppError(
          "Cannot delete an event that has confirmed bookings", 400
        )
      }

      const deleteEvent = await eventRepository.deleteEventById(id)
      if (!deleteEvent) {
          throw new AppError("event not found", 404)
      }

        return null
    }
}