import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL!
}));

app.get("/health", (_req, res) => {
  return res.status(200).json({
    message: "Server healthy"
  });
});

//register routes here:


export default app;