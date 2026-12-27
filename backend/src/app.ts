import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import roleRoutes from "./routes/role.route.js";
import webhookRoutes from "./routes/webhook.routes.js";
import verificationRoutes from "./routes/verification.routes.js";
import userRoutes from "./routes/users.routes.js";
import listingsRoutes from "./routes/listings.routes.js";
import supportRoutes from "./routes/support.routes.js";
import adminUsersRoutes from "./routes/admin-users.routes.js";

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
app.use("/api/users", roleRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/listings", listingsRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin/users", adminUsersRoutes);

export default app;