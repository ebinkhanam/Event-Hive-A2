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
`,

    `
        CREATE TABLE IF NOT EXISTS events (
            id UUID  PRIMARY KEY  DEFAULT gen_random_uuid(),
            title VARCHAR(100) NOT NULL,
            description VARCHAR(100)  NOT NULL,
            category VARCHAR(100)  NOT NULL,
            date TIMESTAMP NOT NULL,
            location VARCHAR(100)  NOT NULL,
            total_seats INTEGER NOT NULL  CHECK(total_seats > 0),
            available_seats INTEGER NOT NULL CHECK(available_seats >= 0 AND available_seats <= total_seats),
            price NUMERIC(10,2) NOT NULL CHECK(price >= 0),
            organizer_id UUID NOT NULL REFERENCES users(id),
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        )     
    `,


      `
      CREATE TABLE IF NOT EXISTS bookings(
          id UUID  PRIMARY KEY  DEFAULT gen_random_uuid(),
          event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
          attendee_id UUID NOT NULL REFERENCES users(id),
          tickets_booked INTEGER NOT NULL CHECK(tickets_booked > 0),
          total_price NUMERIC(10, 2) NOT NULL CHECK(total_price >= 0),
          status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK( status IN ('confirmed' , 'cancelled')),
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
      )
      `

]

export const initDB = async (): Promise<void> => {
    for (const schema of schemas) {
        await pool.query(schema)
    }
}
