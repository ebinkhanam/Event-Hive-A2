import "dotenv/config";

interface Config {
    port: number;
    database_url: string | undefined;
}

export const config: Config = {
    port: Number(process.env.PORT || 3000),
    database_url: process.env.DATABASE_URL,
}
