import {Router} from "express";
import {authController} from "./auth.controller";
import {authenticated, authorizer} from "../../middleware/auth.middleware";

export const authRoutes: Router = Router()

authRoutes.post("/signup", authController.signup)
authRoutes.post("/login", authController.login)