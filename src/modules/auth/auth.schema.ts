import {z} from "zod";

const ROLES = ['attendee', 'organizer'] as const

const roleSchema = z.enum(ROLES, {error: "Role must be attendee or organizer"}).default('attendee')

const emailSchema = z.preprocess(
    (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
    z.email("Invalid email format")
)

export const signupSchema = z.object({
    name:z.string().trim().min(1, "Name is required"),
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
    role: roleSchema

})


export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required")
})


export type SignupData = z.infer<typeof signupSchema>

export type loginData = z.infer<typeof loginSchema>
