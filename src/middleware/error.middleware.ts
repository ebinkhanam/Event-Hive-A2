import type {Request, Response, NextFunction} from "express";
import {AppError} from "../utils/appError";

export const globalErrorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors?.length ? {errors: err.errors} : {}),
        });
        return;
    }

    console.error(err);

    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
};
