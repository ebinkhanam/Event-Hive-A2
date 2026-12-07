import type {Request,Response,NextFunction} from "express";
import {AppError} from "../utils/appError";
import jwt from "jsonwebtoken";
import {config} from "../config/env";
import type {AuthUser, UserRole} from "../types/auth";



export const authenticated = (req:Request , res: Response, next: NextFunction): void => {
    try {
        const header = req.headers.authorization

        const token = header?.match(/^(?:Bearer +)?([A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+){2})$/i)?.[1]

        if (!token){
           return next( new AppError("Unauthorized",401))
        }

        const decode  = jwt.verify(token, config.jwt_secret) as AuthUser

        req.user = decode
        next()

    }catch{
        next( new AppError("Unauthorized",401))
    }

}


export const authorizer = (...roles: UserRole[]) =>
    (req:Request, res: Response, next: NextFunction): void => {
    if (!req.user){
        return next(new AppError("Unauthorized", 401))
    }

    if (!roles.includes(req.user.role)){
        return next(new AppError("Forbidden", 403))
    }
    next()
    }


export const currentUser = (req:Request) : AuthUser => {
   if (!req.user){
      throw new AppError("Unauthorized",401)
   }
   return req.user
}
