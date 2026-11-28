import {z} from "zod";

const ROLES = ["attendee", "organizer"] as const;

const emptyToUndefined = (value: unknown) =>
    value === undefined || value === null || value === "" ? undefined : value;

const roleSchema = z
    .enum(ROLES, {error: "Role must be attendee or organizer"})
    .default("attendee");

export const signupSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
    role: z.preprocess(emptyToUndefined, roleSchema),
});

export type SignupData = z.infer<typeof signupSchema>;
