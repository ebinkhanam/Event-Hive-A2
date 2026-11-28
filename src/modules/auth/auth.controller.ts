import type {Request, Response} from "express";
import {authService} from "./auth.service";
import {signupSchema} from "./auth.schema";
import {AppError} from "../../utils/appError";

export const authController = {
    async signup(req: Request, res: Response): Promise<void> {
        const parsed = signupSchema.safeParse(req.body);

        if (!parsed.success) {
            const errors = parsed.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            }));
            throw new AppError("Validation failed", 400, errors);
        }

        const user = await authService.signup(parsed.data);

        res.status(201).json({
            success: true,
            data: user,
        });
    },
};
