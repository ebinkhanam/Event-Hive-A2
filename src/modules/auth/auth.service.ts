import type {SignupData} from "./auth.schema";
import {authRepository} from "./auth.repository";
import {AppError} from "../../utils/appError";
import bcrypt from "bcryptjs"

export const authService = {
    async signup(data: SignupData) {
        const existingUser = await authRepository.findByEmail(data.email)

        if (existingUser){
            throw new AppError("Email is already registered", 409)
        }

        const hashPassword = await bcrypt.hash(data.password, 10)

        const user = await authRepository.createUser(data.name, data.email, hashPassword, data.role)

        if (!user) {
            throw new Error("Failed to create user")
        }

        const { password: _password, ...userWithoutPassword } = user
        return userWithoutPassword

    },
};
