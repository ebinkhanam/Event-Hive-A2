import {Router} from "express";
import {authController} from "./auth.controller";
import {authenticated, authorizer} from "../../middleware/auth.middleware";
import {validateBody} from "../../middleware/validate.middleware";
import {loginSchema, signupSchema} from "./auth.schema";

export const authRoutes: Router = Router()

authRoutes.post("/signup",  authController.signup)
authRoutes.post("/login", authController.login)