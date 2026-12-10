import express from "express";
import { errorHandler } from "./middleware/error";
import { router } from "./routes";

export const app = express();
app.disable("x-powered-by");
app.set("trust proxy", ["loopback", "uniquelocal"]);
app.use(express.json({ limit: "50kb" }));
app.use("/api", router);
app.use(errorHandler);
