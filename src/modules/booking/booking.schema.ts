import  { z } from "zod"


export const bookingIdSchema = z.object({
    id: z.uuid("Invalid booking id"),
})


export const bookingCreateSchema = z.object({
    "event_id": z.uuid("Event id must be a valid UUID"),
    "tickets_booked": z.number().int().positive("Tickets booked must be greater then 0")
})


export type BookingCreateData =z.infer<typeof bookingCreateSchema>