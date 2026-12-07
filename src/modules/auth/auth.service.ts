import type {loginData, SignupData} from "./auth.schema";
import {authRepository} from "./auth.repository";
import {AppError} from "../../utils/appError";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import {config} from "../../config/env";

export const authService = {
    async signup(data: SignupData) {
        const existingUser = await authRepository.findByEmail(data.email)

        if (existingUser){
            throw new AppError("Email is already registered", 409)
        }

        const hashPassword = await bcrypt.hash(data.password, 10)

        const user = await authRepository.createUser(data.name, data.email, hashPassword, data.role)

        if (!user) {
            throw new AppError("Email is already registered", 409)
        }

        const { password: _password, ...userWithoutPassword } = user
        return userWithoutPassword

    },

    async login(data: loginData) {
        const {email, password} = data
        const findUser = await authRepository.findByEmail(email)
        // console.log(findUser)

        if (!findUser){
            throw new AppError("invalid email or password ", 401)
        }

        const matchPassword = await bcrypt.compare(password, findUser.password)

        if (!matchPassword){
            throw new AppError("invalid email or password ", 401)
        }

        const jwtPayload = {
            id: findUser.id,
            role: findUser.role
        }

        const token = jwt.sign(jwtPayload, config.jwt_secret, {expiresIn: config.jwt_expires_in })




        return {
            token,
            user: {
                id: findUser.id,
                name: findUser.name,
                email: findUser.email,
                role: findUser.role,
            },
        }
    }
};
