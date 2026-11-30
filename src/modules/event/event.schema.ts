import {z} from "zod";


export const eventQuerySchema = z.object({
    search: z.string().trim().max(100).optional()
})



export const eventCreateSchema = z.object({
    title: z.string().trim().min(1 , "Title is required"),
    description: z.string().trim().min(1 , "Description is required"),
    category: z.string().trim().min(1 , "Category is required"),
    date: z.iso.datetime("Date must be a valid ISO date"),
    location: z.string().trim().min(1 , "Location is required"),
    total_seats: z.number().int().positive("Total seats must be greater than 0"),
    price: z.number().min(0, "Price must be 0 or greater ").multipleOf(0.01, "Price can have at most 2 decimal places"),
})




export type EventCreateData =z.infer<typeof eventCreateSchema>

export type EventQuery =z.infer<typeof eventQuerySchema>