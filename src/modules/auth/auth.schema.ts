import {z} from "zod";

const ROLES = ['attendee', 'organizer'] as const

const emptyToUndefined = (value: unknown) => value ===  undefined || value ===  null || value === "" ? undefined : value

const roleSchema = z.enum(ROLES, {error: "Role must be attendee or organizer"}).default('attendee')

const signupSchema = z.object({
    name:z.string().trim().min(1, "Name is required"),
    email:z.string().trim().min(1, "Email is required").toLowerCase(),
    password: z.string().min(1, "Password is required"),
    role: z.preprocess(emptyToUndefined, roleSchema)

})


const loginSchema = z.object({
    email: z.string().trim().min(1, "Email is required").toLowerCase(),
    password: z.string().min(1, "Password is required")
})


export type SignupData = z.infer<typeof signupSchema>

export type loginData = z.infer<typeof loginSchema>

