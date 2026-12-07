import {Pool, type PoolClient} from "pg";
import {config} from "./env";

export const pool = new Pool({
    connectionString: config.database_url
})

export const withTransaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
    const client = await pool.connect()
    let discardClient = false

    try {
        await client.query("BEGIN ISOLATION LEVEL READ COMMITTED")
        const result = await work(client)
        await client.query("COMMIT")
        return result
    } catch (error) {
        try {
            await client.query("ROLLBACK")
        } catch {
            discardClient = true
        }
        throw error
    } finally {
        client.release(discardClient)
    }
}
