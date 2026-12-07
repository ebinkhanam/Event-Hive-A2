import type {Request, Response, NextFunction} from "express";
import {AppError} from "../utils/appError";

export const globalErrorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    const error = err instanceof SyntaxError && "type" in err && err.type === "entity.parse.failed"
        ? new AppError("Validation Error", 400, [
            {field: "body", message: "Request body must be valid JSON"},
        ])
        : err;

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            ...(error.errors?.length ? {errors: error.errors} : {}),
        });
        return;
    }

    console.error(err);

    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
};
