import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import roleRoutes from "./routes/role.route.ts";
import webhookRoutes from "./routes/webhook.routes.ts";

dotenv.config();

const app = express();

app.use('/api/webhooks', webhookRoutes);

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL!
}));
app.use(clerkMiddleware());

app.get("/health", (_req, res) => {
  return res.status(200).json({
    message: "Server healthy"
  });
});

//register routes here:
app.use("/api/users", roleRoutes)

export default app;