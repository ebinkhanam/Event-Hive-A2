import type {Request, Response} from 'express'
import {authService} from "./auth.service";


export const authController = {
    async signup (req:Request, res: Response) : Promise<void> {
        const body = req.body
        const user = await authService.signup(body)
    }
}