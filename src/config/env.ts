import "dotenv/config";
import type {SignOptions} from "jsonwebtoken";

interface Config {
    port: number;
    database_url: string | undefined;
    jwt_secret: string,
    jwt_expires_in: NonNullable<SignOptions["expiresIn"]>
}

export const config: Config = {
    port: Number(process.env.PORT || 3000),
    database_url: process.env.DATABASE_URL,
    jwt_secret: process.env.JWT_SECRET as string ,
    jwt_expires_in: process.env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]> ,
}
