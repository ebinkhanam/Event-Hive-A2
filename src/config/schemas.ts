import {pool} from "./db";

const schemas: string[] = [`
CREATE TABLE IF NOT EXISTS users(
    id UUID  PRIMARY KEY  DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100)  NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK( role IN ('attendee' , 'organizer')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
) 
`]

export const initDB = async (): Promise<void> => {
    for (const schema of schemas) {
        await pool.query(schema)
    }
}
