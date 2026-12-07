import type {UserRole} from "../../types/auth";
import {pool} from "../../config/db";

export interface UserRow {
    id: string,
    name:string,
    email: string,
    password: string,
    role: UserRole,
    created_at: Date,
    updated_at: Date,

}


export const authRepository = {
    async findByEmail(email: string): Promise<UserRow | null> {
        const result = await pool.query<UserRow>(`
        SELECT * FROM users WHERE email=$1
        `, [email])
        return result.rows[0] ?? null
},

  async createUser(name: string, email: string, password: string, role: UserRole): Promise<UserRow | undefined>{
        const result = await pool.query<UserRow>(`
        INSERT INTO users (name, email, password, role, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        ON CONFLICT (email) DO NOTHING
        RETURNING *
        `, [name, email, password, role])
      return result.rows[0]

  }
}
