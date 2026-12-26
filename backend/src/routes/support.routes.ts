import { Router } from "express";
import { requireAdmin } from "../middlewares/require-admin.middleware.js";
import {
  createSupportTicketHandler,
  getSupportTicketsHandler,
  updateTicketStatusHandler,
} from "../controllers/support.controller.js";

const router = Router();

router.post("/", createSupportTicketHandler);

// Admins only
router.get("/admin", requireAdmin, getSupportTicketsHandler);
router.patch("/admin/:ticketId", requireAdmin, updateTicketStatusHandler);

export default router;