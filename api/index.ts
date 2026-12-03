import type {IncomingMessage, ServerResponse} from "node:http";
import {app} from "../src/app";
import {initDB} from "../src/config/schemas";

let dbReady: Promise<void> | null = null;

const ensureDb = (): Promise<void> => {
    dbReady ??= initDB().catch((error: unknown) => {
        dbReady = null;
        throw error;
    });
    return dbReady;
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    try {
        await ensureDb();
    } catch (error) {
        console.error("Failed Database !!", error);
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({success: false, message: "Database initialization failed"}));
        return;
    }

    app(req as never, res as never);
}
