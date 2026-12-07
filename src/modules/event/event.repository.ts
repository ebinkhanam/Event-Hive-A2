import {pool} from "../../config/db";
import type {PoolClient} from "pg";

export interface CreateEventData {
    title: string,
    description: string,
    category: string,
    date: string,
    location: string,
    total_seats: number,
    price: number,
    organizer_id: string
}

export interface EventRow {
    id: string,
    title: string,
    description: string,
    category: string,
    date: Date,
    location: string,
    total_seats: number,
    available_seats: number,
    price: string,
    organizer_id: string,
    created_at: Date,
    updated_at: Date
}


export interface EventWithOrganizerRow extends EventRow {
    organizer_user_name: string,
    organizer_user_email: string,

}


export interface EventUpdateFields {
    title?: string | undefined;
    description?: string | undefined;
    category?: string | undefined;
    date?: string | undefined;
    location?: string | undefined;
    total_seats?: number | undefined;
    available_seats?: number | undefined;
    price?: number | undefined;
}


export const eventRepository = {
    async createEvent(data: CreateEventData) : Promise<EventRow | undefined>{
        const result = await pool.query<EventRow>(`
        INSERT INTO events (
        title, description, category, date, location, total_seats, available_seats,price,organizer_id, created_at, updated_at) VALUES
        ($1,$2,$3,$4,$5,$6,$6,$7,$8,NOW(), NOW()) RETURNING *
        `, [data.title, data.description, data.category, data.date, data.location, data.total_seats, data.price,data.organizer_id])
        return result.rows[0]
    },


    async getAllEvent(search?: string) : Promise<EventRow[] | undefined>{

        if (search){
            const result = await pool.query(`
            SELECT * FROM events
            WHERE title ILIKE $1 OR description ILIKE $1
            ORDER BY created_at DESC
            `, [`%${search}%`])

            return result.rows
        }


        const result = await pool.query<EventRow>(`
        SELECT * FROM events ORDER BY created_at DESC
        `)
        return result.rows
    },


     async findByIdWithOrganizer(id: string) : Promise<EventWithOrganizerRow | null>{
        const result = await pool.query<EventWithOrganizerRow>(`
        SELECT e.*,
        u.name AS organizer_user_name,
        u.email AS organizer_user_email

        FROM events e
        JOIN users u ON u.id = e.organizer_id
        WHERE e.id = $1
        `, [id])
         return result.rows[0] ?? null
     },

    async lockById(client: PoolClient, id: string): Promise<EventRow | null> {
        const result = await client.query<EventRow>(`
        SELECT * FROM events WHERE id = $1 FOR UPDATE
        `, [id])
        return result.rows[0] ?? null
    },

  async countConfirmedTickets(client: PoolClient, eventId: string): Promise<number> {
    const result = await client.query<{ sold: number }>(`
      SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      `, [eventId])

    return result.rows[0]?.sold ?? 0
  },

    async updateEvent(client: PoolClient, id: string, fields: EventUpdateFields): Promise<EventRow | null> {
        const result = await client.query<EventRow>(`
        UPDATE events
        SET title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            available_seats = COALESCE($7, available_seats),
            price = COALESCE($8, price),
            updated_at = statement_timestamp()
        WHERE id = $9
        RETURNING *
        `,[
            fields.title ?? null,
            fields.description ?? null,
            fields.category ?? null,
            fields.date ?? null,
            fields.location ?? null,
            fields.total_seats ?? null,
            fields.available_seats ?? null,
            fields.price ?? null,
            id
        ])
        return result.rows[0] ?? null
    },

    async deleteEventById(client: PoolClient, id: string): Promise<boolean> {
        const result = await client.query(`
        DELETE  FROM events WHERE id = $1
        `,[id])

        return (result.rowCount ?? 0) > 0
    },

}
