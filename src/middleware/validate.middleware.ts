import type {ZodType} from "zod";
import type {Request, Response, NextFunction} from "express";
import {AppError} from "../utils/appError";

type RequestPart = "body" | "params" | "query";

const createValidator = <Data>(
    schema: ZodType<Data>,
    part: RequestPart,
    writeParsedData: (req: Request, data: Data) => void
) =>
    (req: Request, _res: Response, next: NextFunction): void => {
        const parsed = schema.safeParse(req[part]);

        if (!parsed.success) {
            const errors = parsed.error.issues.map(({path, message}) => ({
                field: path.join(".") || part,
                message,
            }));
            return next(new AppError("Validation Error", 400, errors));
        }

        writeParsedData(req, parsed.data);
        next();
    };

export const validateBody = (schema: ZodType) =>
    createValidator(schema, "body", (req, body) => {
        req.body = body;
    });

export const validateParams = <T extends ZodType<Record<string, string>>>(schema: T) =>
    createValidator(schema, "params", (req, params) => {
        req.params = params;
    });

export const validateQuery = (schema: ZodType) =>
    createValidator(schema, "query", (req, query) => {
       
        Object.defineProperty(req, "query", {
            value: query,
            configurable: true,
            enumerable: true,
            writable: false,
        });
    });
