import express from "express";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger";
import { authRouter } from "./routes/auth";
import { itemRouter } from "./routes/item";
import { errorHandler, notFound } from "./middlewares/error";

export const app = express();

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));
app.use("/api/auth", authRouter);
app.use("/api/items", itemRouter);

app.use(notFound);
app.use(errorHandler);
