import type {ZodType} from "zod";
import type {Request, Response, NextFunction} from "express";
import {AppError} from "../utils/appError";


interface ZodIssueLike {
    path: PropertyKey[],
    message: string
}


const toAppError = (error: {issues: ZodIssueLike[]}): AppError =>
    new AppError(
        "Validation Error",
        400,
        error.issues.map(issue => ({
            field: issue.path.join("."),
            message: issue.message
})
    ))

export const validateBody = (schema: ZodType) =>
    (req: Request, res:Response, next:NextFunction): void => {
    const parsed = schema.safeParse(req.body)
        if (!parsed.success){
            return next(toAppError(parsed.error))
        }
        req.body = parsed.data
        next()
    }


export const validateParams =<T extends ZodType<Record<string, string>>>(schema: T) =>
    (req: Request, res:Response, next:NextFunction): void => {
        const parsed = schema.safeParse(req.params)
        if (!parsed.success){
            return next(toAppError(parsed.error))
        }
        req.params = parsed.data
        next()
    }

export const validateQuery = (schema: ZodType) =>
    (req: Request, res:Response, next:NextFunction): void => {
        const parsed = schema.safeParse(req.query)
        if (!parsed.success){
            return next(toAppError(parsed.error))
        }

        Object.defineProperty(req, "query", {
            value: parsed.data,
            configurable: true,
            enumerable: true,
            writable: false
        })
        next()
    }
