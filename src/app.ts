import express, {type Application} from "express";
import {globalErrorHandler} from "./middleware/error.middleware";

export const app: Application = express();

app.get("/", (_req, res) => {
    res.send("this is root route");
});

app.use(globalErrorHandler);
