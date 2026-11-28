import express, {type Application} from "express";
import {globalErrorHandler} from "./middleware/error.middleware";
import {authRoutes} from "./modules/auth/auth.route";

export const app: Application = express();

app.use(express.json());

app.get("/", (_req, res) => {
    res.send("this is root route");
});

app.use("/api/v1/auth", authRoutes);

app.use(globalErrorHandler);
